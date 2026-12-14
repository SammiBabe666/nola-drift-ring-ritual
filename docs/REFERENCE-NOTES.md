# Reference notes

What was looked at to match the behaviour of the official **K.O.-AMP 35 loop set** web tool
(teenage.engineering/apps/ep-35-loopset), inspected on 14 December 2026.

## How it was studied
- The tool's own page, used in a browser: its on-screen text, controls and messages.
- Loading a test file into it and saving a result, then reading the saved file's bytes.
- Reading the page's public JavaScript to understand the rules it applies (bar counting, looper-length
  suggestion, warnings, file layout, naming).

No code, sounds, images, fonts or text were copied. The behaviour was written down and implemented from scratch;
the interface is an original Nola Drift design.

## Observed behaviour (and where it lives here)
| Observed | Implemented in |
|---|---|
| Accepts WAV; files under 10 s are refused ("file too short") | `core/prepare.js` (also accepts AIFF, and MP3/FLAC/OGG/M4A through the platform decoder) |
| Files that aren't 48 kHz are converted to 48 kHz; 24-bit when the source has ≥24 bits, else 16-bit | `core/prepare.js`, `core/resample.js` (own Kaiser-windowed sinc converter) |
| Tempo, beats, meter and loop points are read from `acid`/`smpl` chunks when present ("bpm from file") | `core/wav.js` `parseWav`, `core/loopmath.js` `initialSettings` |
| Otherwise tempo is detected from up to 60 s in the middle of the track; 120 if detection fails | `core/bpm.js` (own onset/autocorrelation detector) |
| Total bars = length in bars, rounding down only when within 5 % of a bar line; max 999 | `barsFor` |
| Suggested looper length: whole bars, prefers 5–20 s, lengths that divide the track, powers of two, ≈10 s; on load prefers an even split into about four loops | `chooseLoopBars`, `initialSettings` |
| Controls: looper length ±1 (1…total bars); time signature 3/4 or 4/4; tempo ½ or ×2, one step each way from the found tempo, max 999; total bars ±1 (1…999); detect bpm | `change*`, `canHalve`, `canDouble` |
| Warnings: "loop too long! max 20 seconds" (save disabled), "loop too short! recommended min 5 seconds", "uneven section! loop will drift" | `derive` |
| Save: whole number of loops when even (silence padded / tail cut), else full length; `smpl` + `acid` appended; name `<name>_<bpm>bpm_<n>bars.wav` | `core/wav.js` `buildLoopWav`, `outputName` |
| Preview loops the whole saved length; space toggles play; drag-and-drop loads | `player.js`, `app.js` |

## Added here (not in the original)
- Works offline as an installable web app, and as macOS / Windows desktop apps.
- AIFF, MP3, FLAC, OGG, M4A input (converted to 48 kHz WAV).
- "Hear one loop" mode, a volume knob with a protective limiter, a waveform showing the loop, each repeat,
  cut-off audio and added silence.
- Saves straight to a chosen folder (desktop, Chrome/Edge), share sheet on phones.

## USB drive settings file (stage 2)
Source: Teenage Engineering, K.O.-AMP 35 user guide, section 15.2 "usb–drive" → "json file"
(teenage.engineering/guides/ep-35), read on 14 December 2026.

| Documented | Implemented in |
|---|---|
| A JSON file in the drive's root folder adjusts how the drive plays its tracks | `src/usb/` page text, `docs/USB-CONFIGURATOR.md` |
| Four parameters, example `{"autoplay": true, "shuffle": false, "playmode": "loop", "volume": 90}` | `core/usbconfig.js` `KEYS`, `DEFAULTS` |
| autoplay: true or false; starts playing the moment the drive is inserted | `validate`, toggle |
| shuffle: true or false; randomises which tracks play, on both the A side and the B side | `validate`, toggle |
| playmode: "loop" (played repeatedly), "oneshot" (played to completion, then stops), "normal" (played to completion, then the next track) | `PLAYMODES`, choice cards |
| volume: any number between 0 and 100; how loud the loops play relative to other inputs | `validate` (whole numbers only, see below), slider + box |
| Mode button: once = next loop, twice = previous, hold = stop, press = start; the current loop plays indefinitely until changed | explanation text only |

### Not documented (so not implemented)
- **The settings file's name.** The guide says "the json file found in the root folder" without naming it. The download
  name is a placeholder until the person types the real name or opens the drive's file (whose name is then kept).
- **Folder layout / A and B sides on disk.** Not documented, so no folder instructions and no ZIP packaging.
- **Volume decimals.** The guide says "any number between 0 and 100". The configurator writes whole numbers only, which
  are always inside that range; decimals are refused rather than rounded.
- **Behaviour on hardware.** Not tested on a K.O.-AMP 35.
