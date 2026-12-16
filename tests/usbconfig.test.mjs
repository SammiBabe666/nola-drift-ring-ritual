import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYS, DEFAULTS, PLAYMODES, FILE_NAME, validate, parseVolumeInput, toJson, describe, summarize, parseImported, isExpectedFileName, isDefault,
  PLAYMODE_TEXT,
} from '../src/core/usbconfig.js';

// The example printed in Teenage Engineering's K.O.-AMP 35 guide, section 15.2 "json file".
const TE_EXAMPLE = { autoplay: true, shuffle: false, playmode: 'loop', volume: 90 };

test('defaults are exactly the example in the official guide', () => {
  assert.deepEqual({ ...DEFAULTS }, TE_EXAMPLE);
  assert.deepEqual(KEYS, ['autoplay', 'shuffle', 'playmode', 'volume']);
  assert.deepEqual(PLAYMODES, ['loop', 'oneshot', 'normal']);
  assert.ok(isDefault(DEFAULTS));
});

test('default configuration file', () => {
  const text = toJson(DEFAULTS);
  assert.equal(text, '{\n  "autoplay": true,\n  "shuffle": false,\n  "playmode": "loop",\n  "volume": 90\n}\n');
  assert.deepEqual(JSON.parse(text), TE_EXAMPLE);
});

test('every accepted value produces valid JSON with only the four documented keys', () => {
  let n = 0;
  for (const autoplay of [true, false]) for (const shuffle of [true, false]) for (const playmode of PLAYMODES)
    for (let volume = 0; volume <= 100; volume++) {
      const c = { autoplay, shuffle, playmode, volume };
      assert.ok(validate(c).ok);
      const back = JSON.parse(toJson(c));
      assert.deepEqual(Object.keys(back), KEYS);
      assert.deepEqual(back, c);
      n++;
    }
  assert.equal(n, 2 * 2 * 3 * 101);
});

test('invalid values are refused and never written', () => {
  const bad = [
    { autoplay: 'true' }, { autoplay: 1 }, { shuffle: null }, { playmode: 'Loop' }, { playmode: 'repeat' },
    { volume: 101 }, { volume: -1 }, { volume: 45.5 }, { volume: '90' }, { volume: NaN }, { volume: Infinity },
    { extra: 1 },
  ];
  for (const b of bad) {
    const c = { ...DEFAULTS, ...b };
    const v = validate(c);
    assert.equal(v.ok, false, JSON.stringify(b));
    assert.ok(Object.keys(v.errors).length >= 1);
    assert.throws(() => toJson(c));
  }
  assert.equal(validate(null).ok, false);
  assert.equal(validate([]).ok, false);
});

test('volume box: reports bad input instead of rounding or clamping it', () => {
  assert.deepEqual(parseVolumeInput('0'), { value: 0 });
  assert.deepEqual(parseVolumeInput(' 90 '), { value: 90 });
  assert.deepEqual(parseVolumeInput('100'), { value: 100 });
  for (const s of ['', '  ', '101', '150', '-1', '4.5', 'loud', '9O', '1e2', '0x10', null, undefined])
    assert.ok(parseVolumeInput(s).error, `"${s}" refused`);
  assert.match(parseVolumeInput('150').error, /above/);
  assert.match(parseVolumeInput('-3').error, /below/);
  assert.match(parseVolumeInput('4.5').error, /whole number/);
});

test('every playmode writes its own exact value', () => {
  for (const m of PLAYMODES) assert.match(toJson({ ...DEFAULTS, playmode: m }), new RegExp(`"playmode": "${m}"`));
  assert.equal(JSON.parse(toJson({ ...DEFAULTS, playmode: 'oneshot' })).playmode, 'oneshot');
  assert.equal(JSON.parse(toJson({ ...DEFAULTS, playmode: 'normal' })).playmode, 'normal');
});

test('behaviour preview is built from the choices, not fixed text', () => {
  assert.deepEqual(describe(DEFAULTS), [
    'Your current track will repeat until you manually change tracks.',
    'Playback starts by itself as soon as you plug the drive into the amp.',
    'Shuffle is off: tracks play in their normal order.',
    'Volume is 90 out of 100, compared with the amp’s other inputs.',
    'These four settings are shared by every track on the drive.',
  ]);
  assert.equal(describe({ ...DEFAULTS, playmode: 'oneshot' })[0], 'Your current track will play once and then stop.');
  assert.equal(describe({ ...DEFAULTS, playmode: 'normal' })[0], 'Your current track will finish and the next track will start automatically.');
  const s = summarize({ autoplay: false, shuffle: true, playmode: 'normal', volume: 40 });
  assert.match(s, /press the amp’s mode button once to start playback/);
  assert.match(s, /randomized across both the A side and the B side/);
  assert.match(s, /Volume is 40/);
  assert.match(summarize({ ...DEFAULTS, volume: 300 }), /Fix the setting/);
  for (const m of PLAYMODES) {
    assert.equal(describe({ ...DEFAULTS, playmode: m })[0], PLAYMODE_TEXT[m]);
    assert.match(summarize({ ...DEFAULTS, playmode: m }), /shared by every track on the drive/);
  }
  // loop must never be described as playing the whole collection
  assert.doesNotMatch(PLAYMODE_TEXT.loop, /\b(all|every|whole|collection)\b/i);
});

test('importing an existing file: valid values kept, problems listed, extras dropped out loud', () => {
  const ok = parseImported('{"autoplay":false,"shuffle":true,"playmode":"oneshot","volume":55}');
  assert.deepEqual(ok.config, { autoplay: false, shuffle: true, playmode: 'oneshot', volume: 55 });
  assert.deepEqual(ok.notes, []);

  const bom = parseImported('\uFEFF' + JSON.stringify(TE_EXAMPLE));
  assert.deepEqual(bom.config, TE_EXAMPLE);

  const messy = parseImported('{"autoplay":true,"playmode":"repeat","volume":150,"tempo":120}');
  assert.deepEqual(messy.config, DEFAULTS);
  assert.equal(messy.notes.length, 4); // shuffle missing, playmode bad, volume bad, tempo unknown
  assert.ok(messy.notes.some((n) => /"tempo"/.test(n) && /will not be in the file/.test(n)));
  assert.ok(messy.notes.some((n) => /"volume" was 150/.test(n)));

  assert.ok(parseImported('{nope').error);
  assert.ok(parseImported('[1,2]').error);
  assert.ok(parseImported('null').error);
});

test('the settings file is always named playback.json', () => {
  assert.equal(FILE_NAME, 'playback.json');
  assert.ok(!/\.json\.json$/i.test(FILE_NAME));
  for (const n of ['playback.json', 'Playback.JSON']) assert.ok(isExpectedFileName(n), n);
  for (const n of ['playback.json.json', 'playback (1).json', 'playback.json.txt', 'usb-playback-settings.json', 'settings.json', '', null])
    assert.equal(isExpectedFileName(n), false, String(n));
});
