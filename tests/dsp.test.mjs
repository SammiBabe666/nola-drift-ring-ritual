import test from 'node:test';
import assert from 'node:assert/strict';
import { resampleChannel } from '../src/core/resample.js';
import { detectBpm } from '../src/core/bpm.js';
import { prepare } from '../src/core/prepare.js';
import { encodePcmWav, parseWav } from '../src/core/wav.js';
import { beatTrack, tone, aiffFile } from './helpers.mjs';

test('resampler: right length, clean sine, unity gain', () => {
  for (const [from, to] of [[44100, 48000], [96000, 48000], [22050, 48000], [32000, 48000]]) {
    const hz = 1000, x = tone(from, 2, hz, 0.5), y = resampleChannel(x, from, to);
    assert.equal(y.length, Math.round(x.length * to / from));
    let err = 0; for (let j = 4000; j < y.length - 4000; j++) err = Math.max(err, Math.abs(y[j] - 0.5 * Math.sin(2 * Math.PI * hz * j / to)));
    assert.ok(err < 2e-3, `${from}->${to} error ${err}`);
  }
});

test('resampler removes content above the new limit when going down', () => {
  const x = tone(96000, 1, 30000, 0.5), y = resampleChannel(x, 96000, 48000);
  let peak = 0; for (let j = 2000; j < y.length - 2000; j++) peak = Math.max(peak, Math.abs(y[j]));
  assert.ok(peak < 0.01, `alias peak ${peak}`);
});

test('tempo detection on beat patterns', () => {
  for (const [bpm, sr] of [[120, 48000], [90, 44100], [128, 48000], [100, 44100], [87.5, 48000], [140, 48000]]) {
    const d = detectBpm(beatTrack(bpm, sr, 30), sr);
    const ok = [bpm, bpm * 2, bpm / 2].some((b) => Math.abs(d - b) <= 0.1);
    assert.ok(ok, `${bpm} detected as ${d}`);
  }
});

test('tempo detection refuses silence', () => {
  assert.throws(() => detectBpm([new Float32Array(48000 * 20)], 48000), /beat/);
});

test('prepare: 44.1k 16-bit is converted to 48k 16-bit and the tempo is found', () => {
  const r = prepare({ buffer: encodePcmWav(beatTrack(120, 44100, 20), 44100, 16) });
  assert.equal(r.info.sampleRate, 48000); assert.equal(r.info.bitsPerSample, 16);
  assert.equal(r.info.totalSamples, 960000); assert.ok(r.converted);
  assert.ok(Math.abs(r.detectedBpm - 120) <= 0.1);
});

test('prepare: 96k 24-bit becomes 48k 24-bit; float wav becomes pcm', () => {
  assert.equal(prepare({ buffer: encodePcmWav(beatTrack(100, 96000, 12), 96000, 24) }).info.bitsPerSample, 24);
  const f = encodePcmWav([tone(48000, 12)], 48000, 16); // make a float copy
  const n = 48000 * 12, buf = new ArrayBuffer(44 + n * 4), dv = new DataView(buf);
  new Uint8Array(buf).set(new Uint8Array(f, 0, 44)); dv.setUint16(20, 3, true); dv.setUint16(32, 4, true); dv.setUint16(34, 32, true);
  dv.setUint32(28, 48000 * 4, true); dv.setUint32(40, n * 4, true); dv.setUint32(4, 36 + n * 4, true);
  for (let i = 0; i < n; i++) dv.setFloat32(44 + i * 4, 0.25 * Math.sin(i / 10), true);
  const r = prepare({ buffer: buf });
  assert.equal(r.info.format, 1); assert.equal(r.info.bitsPerSample, 24);
});

test('prepare: 48k pcm passes through byte for byte, with the file tempo kept', () => {
  const src = encodePcmWav(beatTrack(120, 48000, 12), 48000, 16), copy = src.slice(0);
  const r = prepare({ buffer: src });
  assert.equal(r.converted, false); assert.deepEqual(new Uint8Array(r.buffer), new Uint8Array(copy));
});

test('prepare: aiff and browser-decoded audio both become 48k wav', () => {
  const a = prepare({ buffer: aiffFile(beatTrack(110, 44100, 12), 44100, 24) });
  assert.equal(parseWav(a.buffer).sampleRate, 48000); assert.equal(a.info.bitsPerSample, 24);
  const m = prepare({ decoded: { channels: beatTrack(110, 48000, 12), sampleRate: 48000 } });
  assert.equal(m.info.bitsPerSample, 16); assert.equal(m.info.totalSamples, 48000 * 12);
});

test('prepare: a track shorter than one 5-second loop is refused', () => {
  assert.throws(() => prepare({ buffer: encodePcmWav([tone(48000, 4.5)], 48000, 16) }), /at least 5/);
  assert.doesNotThrow(() => prepare({ buffer: encodePcmWav([tone(48000, 6)], 48000, 16) }));
});
