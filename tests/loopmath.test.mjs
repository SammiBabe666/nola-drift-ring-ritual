import test from 'node:test';
import assert from 'node:assert/strict';
import { countBars, suggestLoopBars, barsFor, initialSettings, derive, changeBpm, changeBars, changeLoopBars, changeMeter, canHalve, canDouble, outputName, MIN_FILE_SEC } from '../src/core/loopmath.js';

const info = (sec, extra = {}) => ({ sampleRate: 48000, totalSamples: Math.round(sec * 48000), bpm: null, beats: null, meter: null, loopStart: null, loopEnd: null, ...extra });

test('bars: a leftover shorter than one beat is a tail, not another bar', () => {
  // 120 bpm, 4/4: a bar is 2 s, a beat 0.5 s
  assert.equal(countBars(64, 120, 4), 32);
  assert.equal(countBars(64.4, 120, 4), 32);   // 0.8 of a beat left over: tail
  assert.equal(countBars(64.5, 120, 4), 33);   // a whole beat left over: a new bar
  assert.equal(countBars(0.1, 120, 4), 1);
  assert.equal(countBars(10000, 300, 4), 999);
  // 90 bpm, 3/4: a beat is 2/3 s
  assert.equal(countBars(24 + 0.6, 90, 3), 12);
  assert.equal(countBars(24 + 0.7, 90, 3), 13);
});

test('looper length: fits 5..20 s, then repeats evenly, then a phrase length, then near 10 s', () => {
  for (const [bars, bpm, meter] of [[32, 120, 4], [64, 174, 4], [16, 70, 4], [24, 95, 3], [100, 140, 4], [37, 128, 4]]) {
    const barSec = 60 * meter / bpm, n = suggestLoopBars(bars, barSec), sec = n * barSec;
    assert.ok(sec >= 5 && sec <= 20, `${bars} bars @${bpm}: ${n} bars = ${sec}s`);
  }
  assert.equal(suggestLoopBars(32, 2), 4);     // 120 bpm: 4 bars = 8 s divides 32 and is a phrase; 8 bars (16 s) is further from 10 s
  assert.equal(suggestLoopBars(30, 2), 5);     // divides 30, 10 s exactly (no phrase length divides 30 inside 5..20 s except 1, 2 which don't fit)
  assert.equal(suggestLoopBars(37, 2), 4);     // nothing divides 37 inside the range: phrase length 4 (8 s) wins
  assert.equal(suggestLoopBars(10, 30), 1);    // one bar is already too long: the shortest
  assert.equal(suggestLoopBars(3, 1), 3);      // even the whole track is short: all of it
});

test('first settings: tempo found by listening, suggested looper length', () => {
  const s = initialSettings(info(64), 120, 4);
  assert.deepEqual([s.bpm, s.meter, s.bars, s.loopBars, s.source], [120, 4, 32, 4, 'detected']);
  const d = derive({ sampleRate: 48000, totalSamples: 64 * 48000, ...s });
  assert.equal(d.loopSamples, 384000); assert.equal(d.outSamples, 64 * 48000); assert.equal(d.warning, null);
});

test('first settings: a prepared file keeps its own tempo, meter, bars and loop', () => {
  const sec = 36 * 3 * 60 / 90; // 36 bars of 3/4 at 90 bpm
  const s = initialSettings(info(sec, { bpm: 90, beats: 108, meter: 3, loopStart: 0, loopEnd: Math.round(6 * 3 * 60 / 90 * 48000) }), null, 4);
  assert.deepEqual([s.bpm, s.meter, s.bars, s.loopBars, s.source], [90, 3, 36, 6, 'from file']);
});

test('first settings: a beat count that only divides by 3 switches to 3/4', () => {
  const s = initialSettings(info(27 * 60 / 90, { bpm: 90, beats: 27 }), null, 4);
  assert.equal(s.meter, 3); assert.equal(s.bars, 9);
});

test('first settings: a loop that is not whole bars is not trusted', () => {
  const s = initialSettings(info(64, { bpm: 120, beats: 128, loopStart: 0, loopEnd: Math.round(9.3 * 48000) }), null, 4);
  assert.equal(s.loopBars, suggestLoopBars(32, 2));
});

test('no tempo at all falls back to 120', () => {
  const s = initialSettings(info(40), null, 4);
  assert.equal(s.bpm, 120); assert.equal(s.source, 'default');
});

test('warnings: too long blocks saving, very short and uneven only warn', () => {
  const base = { sampleRate: 48000, totalSamples: 48000 * 64, bpm: 120, meter: 4, bars: 32 };
  const long = derive({ ...base, loopBars: 11 });
  assert.equal(long.warning.level, 'error'); assert.equal(long.canSave, false);
  const short = derive({ ...base, loopBars: 2 });
  assert.equal(short.warning.level, 'warn'); assert.equal(short.canSave, true);
  const uneven = derive({ ...base, loopBars: 5 });
  assert.equal(uneven.warning.level, 'warn'); assert.match(uneven.warning.title, /line up/); assert.equal(uneven.outSamples, base.totalSamples);
});

test('saved length is a whole number of loops; tempo is restated for whole samples', () => {
  const d = derive({ sampleRate: 48000, totalSamples: 48000 * 60, bpm: 123.37, meter: 4, bars: 30, loopBars: 3 });
  assert.equal(d.outSamples, d.loopSamples * 10);
  assert.ok(Math.abs(d.effectiveBpm - 123.37) < 0.001);
  assert.equal(d.loopSamples, Math.round(3 * 4 * 60 / 123.37 * 48000));
});

test('controls', () => {
  let s = initialSettings(info(64), 120, 4);
  s = changeLoopBars(s, 99); assert.equal(s.loopBars, 32);
  s = changeLoopBars(s, 0); assert.equal(s.loopBars, 1);
  s = changeLoopBars(s, 8); s = changeBars(s, 16); assert.equal(s.bars, 16); assert.equal(s.loopBars, 8); // your looper choice stays
  s = changeBars(s, 4); assert.equal(s.loopBars, 4);
  s = changeMeter(s, 64, 3); assert.equal(s.meter, 3); assert.equal(s.bars, 43);
  s = changeBpm({ ...s, meter: 4 }, 64, 60); assert.equal(s.bars, 16);
  assert.equal(canHalve({ bpm: 120 }), true); assert.equal(canHalve({ bpm: 59 }), false);
  assert.equal(canDouble({ bpm: 150 }), true); assert.equal(canDouble({ bpm: 151 }), false);
  assert.equal(MIN_FILE_SEC, 5);
});

test('file names', () => {
  assert.equal(outputName('night walk.wav', 119.996, 4), 'night walk_120bpm_4bar-loop.wav');
  assert.equal(outputName('night walk_120bpm_4bar-loop.wav', 87.5, 8), 'night walk_88bpm_8bar-loop.wav');
  assert.equal(outputName('older_97bpm_7bars.wav', 97, 7), 'older_97bpm_7bar-loop.wav'); // 1.x names are replaced too
  assert.equal(outputName('song.mp3', 90, 2), 'song_90bpm_2bar-loop.wav');
  assert.equal(outputName('', 90, 2), 'ring-ritual-loop_90bpm_2bar-loop.wav');
});

// File compatibility: for the same settings, the numbers written into the file (loop end, length, tempo) match what
// a file the amp already accepts carries: a 21-bar 3/4 track at 97 bpm with a 7-bar loop has
// 1870515 samples, loop end 623505 and tempo 97.0000228881836 (checked against a real loop file, 14 Dec 2026).
test('the numbers written into the file match a known-good loop file', () => {
  const total = Math.round(21 * 3 * 60 / 97 * 48000);
  const d = derive({ sampleRate: 48000, totalSamples: total, bpm: 97, meter: 3, bars: 21, loopBars: 7 });
  assert.equal(d.loopSamples, 623505);
  assert.equal(d.outSamples, 1870515);
  assert.equal(Math.fround(d.effectiveBpm), 97.0000228881836);
});
