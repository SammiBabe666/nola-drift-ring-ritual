# Reference notes

What Ring Ritual relies on from outside the project, and how it was written.

## Clean-room rewrite in 1.2.1 (14 December 2026)
Versions 1.0.0 to 1.2.0 were written after reading the public JavaScript of Teenage Engineering's K.O.-AMP 35 loop set
web tool to learn how it behaves. No code was pasted, but an audit in 1.2.1 found that some parts followed that code
too closely to count as independent work:
- the bar count, looper-length suggestion and first-settings rules (`core/loopmath.js`) restated TE's rules with
  the same structure and constants;
- the loop-file writer and chunk walker in `core/wav.js` followed TE's approach, including its pad-byte check;
- several messages and the empty-screen instructions used TE's wording.

All of that was replaced in 1.2.1, written from scratch without TE's code: Ring Ritual's own rules for counting
bars, suggesting a looper length, trusting a file's own data, halving and doubling the tempo and naming files; a
loop-file writer built a different way around the public RIFF chunk layouts; and new wording throughout.

What is still shared with TE's tool is only what the hardware needs, which are facts rather than code: a 48 kHz WAV,
`smpl` and `acid` chunks holding the loop end, tempo, beats and time signature in their standard layouts, and loops of
5 to 20 seconds. The rewritten writer produces byte-identical files to 1.2.0 for the same settings, so loops made with
any version behave the same on the amp.

The audio engine (WAV/AIFF reading, the 48 kHz converter, tempo detection, playback), the interface, the artwork and
the USB Configurator were always original: TE's tool uses WebAssembly libraries (libsndfile, libsamplerate, TagLib) and
React; Ring Ritual uses none of them and has no dependencies.

## The device facts used
| Fact | Where |
|---|---|
| The looper works with loops of 5 to 20 seconds; longer loops can't be used | `LOOP_MIN_SEC`, `LOOP_MAX_SEC` in `core/loopmath.js` |
| A loop file is a 48 kHz PCM WAV | `core/prepare.js`, `core/resample.js` |
| The loop is a `smpl` loop from sample 0; tempo, beats and time signature go in an `acid` chunk | `core/wav.js` |

## Ring Ritual's own rules (1.2.1)
| Rule | Where |
|---|---|
| A track must be at least one shortest loop long (5 s) | `MIN_FILE_SEC` |
| Every started bar counts, unless less than one beat is left over (a tail) | `countBars` |
| Looper suggestion: lengths that fit 5–20 s, ranked by: repeats evenly → phrase length (1, 2, 4, 8…) → nearest 10 s (the log-middle of 5–20 s) | `suggestLoopBars` |
| A file's own beat count is trusted when it is whole bars and matches the audio to within a beat; its own loop when it is whole bars to within a sixteenth note | `initialSettings` |
| ½ and ×2 as often as you like, within 30–300 bpm; changing total bars keeps your looper length | `canHalve`, `canDouble`, `changeBars` |
| Names: `<name>_<bpm>bpm_<n>bar-loop.wav` | `outputName` |

## Added here (not in TE's tool)
- Works offline as an installable web app, and as macOS / Windows desktop apps.
- AIFF, MP3, FLAC, OGG, M4A input (converted to 48 kHz WAV).
- "Hear one loop" mode, a volume knob with a protective limiter, a waveform showing the loop, each repeat,
  cut-off audio and added silence.
- Saves straight to a chosen folder (desktop, Chrome/Edge), share sheet on phones.
- Stage 2, the USB Configurator.

## USB drive settings file (stage 2)
Source: Teenage Engineering, K.O.-AMP 35 user guide, section 15.2 "usb–drive" → "json file"
(teenage.engineering/guides/ep-35), read on 14 December 2026 and again on 16 December 2026.

| Documented | Implemented in |
|---|---|
| A JSON file in the drive's root folder adjusts how the drive plays its tracks | `src/usb/` page text, `docs/USB-CONFIGURATOR.md` |
| Four parameters, example `{"autoplay": true, "shuffle": false, "playmode": "loop", "volume": 90}` | `core/usbconfig.js` `KEYS`, `DEFAULTS` |
| autoplay: true or false; starts playing the moment the drive is inserted | `validate`, toggle |
| shuffle: true or false; randomises which tracks play, on both the A side and the B side | `validate`, toggle |
| playmode: "loop" (played repeatedly), "oneshot" (played to completion, then stops), "normal" (played to completion, then the next track) | `PLAYMODES`, choice cards |
| volume: any number between 0 and 100; how loud the loops play relative to other inputs | `validate` (whole numbers only, see below), slider + box |
| Mode button: once = next loop, twice = previous, hold = stop, press = start; the current loop plays indefinitely until changed | explanation text only |
| Ordinary audio files on the drive auto-loop and can be played along with; files must be prepared in the loop set tool only to sync with the looper | "two stages, two different jobs" on the page, `docs/USB-CONFIGURATOR.md` §2 |

### Not documented (so not implemented)
- **The settings file's name.** The guide says "the json file found in the root folder" without naming it. Since 1.2.2
  the configurator always names the file `playback.json`. That name is **community-confirmed, not documented**: it comes
  from real-world reports in r/teenageengineering, where a user with Loop Set playback problems confirmed that naming
  the JSON file `playback` resolved the filename question. It is not attributed to Teenage Engineering anywhere in the
  tool or the docs. (Before 1.2.2 the download name was a placeholder the person had to replace.)
- **Folder layout / A and B sides on disk.** Not documented, so no folder instructions and no ZIP packaging.
- **Volume decimals.** The guide says "any number between 0 and 100". The configurator writes whole numbers only, which
  are always inside that range; decimals are refused rather than rounded.
- **Behaviour on hardware.** Not tested on a K.O.-AMP 35.
