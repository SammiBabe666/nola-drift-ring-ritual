import test from 'node:test';
import assert from 'node:assert/strict';
import { barsFor, chooseLoopBars, initialSettings, derive, changeBpm, changeBars, changeLoopBars, changeMeter, canHalve, canDouble, outputName } from '../src/core/loopmath.js';

const info = (sec, extra = {}) => ({ sampleRate: 48000, totalSamples: Math.round(sec * 48000), bpm: null, beats: null, meter: null, loopStart: null, loopEnd: null, ...extra });

test('bars: a hair past a bar line still counts as that bar', () => {
  assert.equal(barsFor(64.05, 120, 4).bars, 32);   // 32.025 bars
  assert.equal(barsFor(64.2, 120, 4).bars, 33);    // 32.1 bars -> rounds up
  assert.equal(barsFor(0.1, 120, 4).bars, 1);
  assert.equal(barsFor(10000, 999, 4).bars, 999);
});

test('suggested looper length lands in 5..20 s and prefers even, power-of-two lengths', () => {
  for (const [bars, bpm] of [[32, 120], [64, 174], [16, 70], [24, 95], [100, 140]]) {
    const n = chooseLoopBars(bars, 240 / bpm), len = n * 240 / bpm;
    assert.ok(len >= 5 && len <= 20, `${bars} bars @${bpm}: ${n} bars = ${len}s`);
  }
  assert.equal(chooseLoopBars(32, 2), 4);   // 120 bpm 4/4: four bars = 8 s
});

test('first settings: tempo detected, track split evenly into about four loops', () => {
  const s = initialSettings(info(64), 120, 4);
  assert.deepEqual([s.bpm, s.meter, s.bars, s.loopBars, s.source], [120, 4, 32, 8, 'detected']);
  const d = derive({ sampleRate: 48000, totalSamples: 64 * 48000, ...s });
  assert.equal(d.loopSamples, 768000); assert.equal(d.outSamples, 64 * 48000); assert.equal(d.warning, null);
});

test('first settings: a prepared file keeps its own tempo, meter, bars and loop', () => {
  const sec = 36 * 3 * 60 / 90; // 36 bars of 3/4 at 90 bpm
  const s = initialSettings(info(sec, { bpm: 90, beats: 108, meter: 3, loopStart: 0, loopEnd: Math.round(6 * 3 * 60 / 90 * 48000) }), null, 4);
  assert.deepEqual([s.bpm, s.meter, s.bars, s.loopBars, s.source], [90, 3, 36, 6, 'from file']);
});

test('no tempo at all falls back to 120', () => {
  const s = initialSettings(info(40), null, 4);
  assert.equal(s.bpm, 120); assert.equal(s.source, 'default');
});

test('warnings: too long blocks saving, too short and uneven only warn', () => {
  const base = { sampleRate: 48000, totalSamples: 48000 * 64, bpm: 120, meter: 4, bars: 32 };
  const long = derive({ ...base, loopBars: 11 });
  assert.equal(long.warning.title, 'loop too long'); assert.equal(long.canSave, false);
  const short = derive({ ...base, loopBars: 2 });
  assert.equal(short.warning.title, 'loop too short'); assert.equal(short.canSave, true);
  const uneven = derive({ ...base, loopBars: 5 });
  assert.equal(uneven.warning.title, 'uneven section'); assert.equal(uneven.outSamples, base.totalSamples);
});

test('saved length is a whole number of loops; tempo is corrected for rounding', () => {
  const d = derive({ sampleRate: 48000, totalSamples: 48000 * 60, bpm: 123.37, meter: 4, bars: 30, loopBars: 3 });
  assert.equal(d.outSamples, d.loopSamples * 10);
  assert.ok(Math.abs(d.effectiveBpm - 123.37) < 0.001);
  assert.equal(d.loopSamples, Math.round(3 * 4 * 60 / 123.37 * 48000));
});

test('controls', () => {
  let s = initialSettings(info(64), 120, 4);
  s = changeLoopBars(s, 99); assert.equal(s.loopBars, 32);
  s = changeLoopBars(s, 0); assert.equal(s.loopBars, 1);
  s = changeBars(s, 16); assert.equal(s.bars, 16); assert.ok(s.loopBars >= 1 && s.loopBars <= 16);
  s = changeMeter(s, 64, 3); assert.equal(s.meter, 3); assert.equal(s.bars, 43);
  s = changeBpm({ ...s, meter: 4 }, 64, 60); assert.equal(s.bars, 16);
  assert.equal(canHalve({ bpm: 120, baseBpm: 120 }), true);
  assert.equal(canHalve({ bpm: 60, baseBpm: 120 }), false);
  assert.equal(canDouble({ bpm: 240, baseBpm: 120 }), false);
  assert.equal(canDouble({ bpm: 600, baseBpm: 600 }), false); // would pass 999
});

test('file names', () => {
  assert.equal(outputName('night walk.wav', 119.996, 4), 'night walk_120bpm_4bars.wav');
  assert.equal(outputName('night walk_120bpm_4bars.wav', 87.5, 8), 'night walk_88bpm_8bars.wav');
  assert.equal(outputName('song.mp3', 90, 2), 'song_90bpm_2bars.wav');
  assert.equal(outputName('', 90, 2), 'output_90bpm_2bars.wav');
});

// Observed from the reference web tool (k.o.-amp 35 loop set, 2026-12-14): a 21-bar 3/4 track at 97 bpm,
// looper length 7, saved as nd_test_97bpm_7bars.wav with 1870515 samples, loop end 623505, tempo 97.0000228881836, 63 beats.
test('same numbers as the reference tool for the same settings', () => {
  const total = Math.round(21 * 3 * 60 / 97 * 48000);
  const d = derive({ sampleRate: 48000, totalSamples: total, bpm: 97, meter: 3, bars: 21, loopBars: 7 });
  assert.equal(d.loopSamples, 623505);
  assert.equal(d.outSamples, 1870515);
  assert.equal(Math.fround(d.effectiveBpm), 97.0000228881836);
  assert.equal(outputName('nd_test.wav', d.effectiveBpm, 7), 'nd_test_97bpm_7bars.wav');
});
