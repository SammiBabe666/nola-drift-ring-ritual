import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYS, DEFAULTS, PLAYMODES, validate, parseVolumeInput, toJson, summarize, parseImported, checkFileName, isDefault,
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

test('summary is built from the choices, not fixed text', () => {
  assert.equal(summarize(DEFAULTS),
    'Your USB drive will start playing by itself as soon as it is plugged in, shuffle will be off, volume will be set to 90, and each track will repeat until playback is changed. These settings apply to every track on the drive.');
  const s = summarize({ autoplay: false, shuffle: true, playmode: 'normal', volume: 40 });
  assert.match(s, /press the mode button/); assert.match(s, /shuffle will be on/); assert.match(s, /set to 40/); assert.match(s, /next track will start/);
  assert.match(summarize({ ...DEFAULTS, playmode: 'oneshot' }), /play once and then playback will stop/);
  assert.match(summarize({ ...DEFAULTS, volume: 300 }), /fix the setting/);
  for (const m of PLAYMODES) assert.match(summarize({ ...DEFAULTS, playmode: m }), /every track on the drive/);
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

test('file name check', () => {
  assert.deepEqual(checkFileName(' settings.json '), { name: 'settings.json' });
  assert.deepEqual(checkFileName('Config.JSON'), { name: 'Config.JSON' });
  for (const s of ['', 'settings.txt', 'a/b.json', 'c:\\x.json', 'bad?.json', 'x'.repeat(205) + '.json']) assert.ok(checkFileName(s).error, s);
});
