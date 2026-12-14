import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWav, encodePcmWav, decodePcm, buildLoopWav, isPassThrough, decodeAiff } from '../src/core/wav.js';
import { tone, withChunk, aiffFile } from './helpers.mjs';

const ab = (u8) => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);

test('16 and 24 bit wav round trip', () => {
  for (const bits of [16, 24]) {
    const a = tone(48000, 1, 440, 0.5), b = tone(48000, 1, 220, -0.25);
    const info = parseWav(encodePcmWav([a, b], 48000, bits));
    assert.equal(info.channels, 2); assert.equal(info.sampleRate, 48000); assert.equal(info.bitsPerSample, bits);
    assert.equal(info.totalSamples, 48000); assert.ok(isPassThrough(info));
    const [x, y] = decodePcm(encodePcmWav([a, b], 48000, bits), info);
    const tol = bits === 16 ? 2 / 32768 : 2 / 8388608;
    for (let i = 0; i < 48000; i += 97) { assert.ok(Math.abs(x[i] - a[i]) <= tol); assert.ok(Math.abs(y[i] - b[i]) <= tol); }
  }
});

test('loop file carries smpl + acid that read back exactly', () => {
  const src = encodePcmWav([tone(48000, 12)], 48000, 16), info = parseWav(src);
  const out = buildLoopWav(src, info, { loopEndSample: 240000, totalSamples: 480000, bpm: 96, beats: 40, meter: 4 });
  const back = parseWav(ab(out));
  assert.equal(back.loopStart, 0); assert.equal(back.loopEnd, 240000);
  assert.equal(back.bpm, 96); assert.equal(back.beats, 40); assert.equal(back.meter, 4);
  assert.equal(back.totalSamples, 480000); assert.equal(back.sampleRate, 48000);
  assert.deepEqual(back.chunks.map((c) => c.id), ['fmt ', 'data', 'smpl', 'acid']);
  assert.equal(new DataView(out.buffer).getUint32(4, true), out.byteLength - 8);
});

test('audio is padded with silence or cut to the saved length', () => {
  const src = encodePcmWav([tone(48000, 10, 440, 0.9)], 48000, 16), info = parseWav(src);
  const longer = parseWav(ab(buildLoopWav(src, info, { loopEndSample: 100, totalSamples: 600000, bpm: 120, beats: 4, meter: 4 })));
  const pcm = decodePcm(ab(buildLoopWav(src, info, { loopEndSample: 100, totalSamples: 600000, bpm: 120, beats: 4, meter: 4 })), longer)[0];
  assert.equal(longer.totalSamples, 600000);
  assert.ok(pcm.subarray(480000).every((v) => v === 0), 'padding is silent');
  assert.ok(Math.abs(pcm[1000]) > 0, 'original audio kept');
  const shorter = parseWav(ab(buildLoopWav(src, info, { loopEndSample: 100, totalSamples: 1000, bpm: 120, beats: 4, meter: 4 })));
  assert.equal(shorter.totalSamples, 1000);
});

test('pass-through keeps the original sample bytes untouched', () => {
  const src = encodePcmWav([tone(48000, 10, 333, 0.7), tone(48000, 10, 111, 0.3)], 48000, 24), info = parseWav(src);
  const out = buildLoopWav(src, info, { loopEndSample: 1, totalSamples: info.totalSamples, bpm: 100, beats: 16, meter: 4 });
  const a = new Uint8Array(src, info.dataOffset, info.dataLength), back = parseWav(ab(out));
  assert.deepEqual(out.subarray(back.dataOffset, back.dataOffset + back.dataLength), a);
});

test('other chunks survive, old smpl/acid are replaced, odd chunk sizes handled', () => {
  let src = encodePcmWav([tone(48000, 10)], 48000, 16);
  src = withChunk(src, 'LIST', new TextEncoder().encode('INFOISFT\x05\x00\x00\x00abcd\x00')); // odd size, padded
  const first = buildLoopWav(src, parseWav(src), { loopEndSample: 1000, totalSamples: 480000, bpm: 90, beats: 8, meter: 4 });
  const again = buildLoopWav(ab(first), parseWav(ab(first)), { loopEndSample: 2000, totalSamples: 480000, bpm: 91, beats: 12, meter: 3 });
  const p = parseWav(ab(again));
  assert.deepEqual(p.chunks.map((c) => c.id), ['fmt ', 'LIST', 'data', 'smpl', 'acid']);
  assert.equal(p.loopEnd, 2000); assert.equal(p.meter, 3); assert.equal(p.beats, 12); assert.ok(Math.abs(p.bpm - 91) < 1e-4);
});

test('8-bit wav pads with its own silence value (128)', () => {
  const n = 480000, buf = new ArrayBuffer(44 + n), dv = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 48000, true); dv.setUint32(28, 48000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
  new Uint8Array(buf, 44).fill(128);
  const out = buildLoopWav(buf, parseWav(buf), { loopEndSample: 10, totalSamples: n + 100, bpm: 120, beats: 4, meter: 4 });
  const back = parseWav(ab(out));
  assert.ok(out.subarray(back.dataOffset + n, back.dataOffset + n + 100).every((v) => v === 128));
});

test('rejects files that are not usable wav', () => {
  assert.throws(() => parseWav(new ArrayBuffer(8)), /isn't a wav/);
  const bad = new Uint8Array(encodePcmWav([tone(48000, 1)], 48000, 16)); new DataView(bad.buffer).setUint16(20, 2, true);
  assert.throws(() => parseWav(bad.buffer), /compressed/);
  assert.throws(() => buildLoopWav(encodePcmWav([tone(48000, 1)], 48000, 16), parseWav(encodePcmWav([tone(48000, 1)], 48000, 16)), { loopEndSample: 0, totalSamples: 1, bpm: 1, beats: 1, meter: 4 }), /don't add up/);
});

test('aiff 16 and 24 bit decode', () => {
  for (const bits of [16, 24]) {
    const a = tone(44100, 1, 440, 0.5), d = decodeAiff(aiffFile([a, a], 44100, bits));
    assert.equal(d.sampleRate, 44100); assert.equal(d.channels.length, 2); assert.equal(d.channels[0].length, 44100);
    for (let i = 0; i < 44100; i += 101) assert.ok(Math.abs(d.channels[1][i] - a[i]) < 1e-3);
  }
});
