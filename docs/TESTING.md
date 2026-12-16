# Testing report

Status words: **passed** (run and passed), **failed**, **partial** (works with a stated limit), **not tested**.
Nothing is marked passed without having been run.

## Automated (every push, `npm test` + CI)
| Area | Status | How |
|---|---|---|
| WAV read/write, 16/24-bit round trip, AIFF 16/24-bit read | passed | `tests/wav.test.mjs` |
| Loop file: smpl/acid written and read back exactly; other chunks kept; old loop data replaced; odd chunk sizes | passed | `tests/wav.test.mjs` |
| Padding with silence / trimming; 8-bit silence value; 48 kHz pass-through is byte-identical | passed | `tests/wav.test.mjs` |
| Bars, looper-length suggestion, warnings, controls, half/double limits, file names | passed | `tests/loopmath.test.mjs` |
| Loop end, length and stored tempo match a known-good loop file for the same settings | passed | `tests/loopmath.test.mjs` |
| 44.1/22.05/32/96 kHz → 48 kHz accuracy; aliasing removed when going down | passed | `tests/dsp.test.mjs` |
| Tempo detection (90, 100, 120, 128, 140, 87.5 bpm patterns; silence refused) | passed | `tests/dsp.test.mjs` |
| Load pipeline: conversion, float WAV, AIFF, decoded audio, <5 s refused | passed | `tests/dsp.test.mjs` |
| Browser build caches every file; no outside requests; hub build carries GTM correctly | passed | `tests/build.test.mjs` |
| Desktop app (Linux, xvfb): opens a file, analyses, saves through the native save handler, file checked | passed | CI `ND_RITUAL_SMOKE` |
| USB Configurator: defaults equal TE's example; all 1,212 accepted combinations give valid JSON with only the four keys; invalid values refused, never written; volume box never rounds or clamps; each playmode writes its own value; behaviour preview built from choices; import keeps good values and lists every problem; file name is always `playback.json` (never `.json.json`) | passed | `tests/usbconfig.test.mjs` |
| Hub build: GTM, consent, banner and canonical on both pages; both stages cached offline; stages link to each other | passed | `tests/build.test.mjs` |
| Desktop app stage 2 (Linux, xvfb): opens the configurator, changes settings, saves through the native `save-json` handler, file content checked | passed | CI `ND_RITUAL_SMOKE` (run locally 14 Dec 2026 too) |

## Browser edition (headless Chrome, 14 Dec 2026)
| Check | Status |
|---|---|
| Start-up, no console errors | passed |
| "offline ready" only after the service worker confirms every file is cached | passed |
| Load 44.1 kHz WAV → converted, 128.00 bpm detected, 16 bars, 4-bar looper | passed |
| Play / stop, looper length ±, uneven-section warning, ½ / ×2 and back | passed |
| Save → `night_walk_128bpm_4bars.wav`: 48 kHz, 30.0 s, loop end 360000, tempo 128, 64 beats, 4/4 | passed |
| 5-second file refused with "file too short" | passed |
| Network switched off → reload → app starts → load and analyse a track | passed |
| Phone layout (390×844): no sideways scrolling, all controls reachable | passed |

## USB Configurator 1.2.2, browser (headless Chrome, 16 Dec 2026, 38 checks)
| Check | Status |
|---|---|
| Download is named exactly `playback.json`: plain download, Chrome/Edge save picker, phone share sheet, phone without share | passed |
| Downloaded file is valid JSON with autoplay, shuffle, playmode, volume in that order; defaults match TE's example | passed |
| loop, oneshot, normal: preview and downloaded file both hold the chosen value | passed |
| Toggles, playmode cards and volume box update the preview and "what your drive will do" immediately | passed |
| Behaviour sentences for each playmode; shuffle mentions both the A side and the B side; autoplay off says how to start playback | passed |
| Invalid volume: marked not valid, download refused | passed |
| copy json: clipboard text equals the preview, message names `playback.json` | passed |
| Opening existing files: valid `playback.json`; another name (loaded, with a note about the name); broken JSON refused without breaking the page; bad values and unknown keys listed; download afterwards still `playback.json` | passed |
| `playback.json` label and "playback instructions, not audio files" note above the preview; no file-name box | passed |
| Two-stages section, eight install steps, "Why wasn't my USB playing correctly?", disclaimer, community attribution in about | passed |
| Network off after loading: stage 2 and stage 1 both open | passed |
| Stage 1 unchanged: opens and analyses a 128 bpm test track | passed |
| Phone (iPhone 13 size): no sideways scrolling | passed |
| No console errors | passed |
| Updates (6 checks): returning visitor sees "new version · reload" on both stages; one tap switches stage 2 to the new version; after all tabs close the next visit runs the new version | passed |
| `playback.json` read by a real K.O.-AMP 35 | **not tested** (no hardware) |

## USB Configurator, browser (headless Chrome, 14 Dec 2026, 39 checks)
| Check | Status |
|---|---|
| Stage 1 still: offline ready, loads a 44.1 kHz WAV, 128 bpm / 16 bars / 4-bar looper, saves `night_128bpm_4bars.wav` (48 kHz, acid chunk) | passed |
| Stage nav both ways; stage 2 opens without running stage 1 | passed |
| Default preview and summary; required explanation visible; "how does this work?" opens | passed |
| Toggles, playmode cards (click and arrow keys), slider and number box all update the preview and the summary | passed |
| Volume 150, 4.5, empty, "loud", -2: error shown, preview marked not valid, slider unchanged, download refused, focus moves to the box | passed |
| Reset to defaults | passed |
| Download: exact file text, name taken from the file-name box; bad name (.txt) flagged | passed |
| Copy to clipboard gives the same text | passed |
| Opening an existing .json: valid values kept, its name kept, bad values and unknown keys listed | passed |
| Track list: a stage 1 export recognised (tempo, looper bars), a plain WAV, an unsupported file warned; every row shows the same shared settings | passed |
| "understanding json" dialog | passed |
| Network off: stage 2 opens from `usb/` and `usb/index.html`, light says offline ready | passed |
| Phone (390×844): no sideways scrolling on either stage; taps work | passed |
| No console errors | passed |
| The settings file read by a real K.O.-AMP 35 | **not tested** (no hardware) |

## Compatibility with the official web tool (14 Dec 2026)
| Check | Status |
|---|---|
| A file saved by this tool, loaded into the official tool, shows "bpm from file", 97.00 bpm, 3/4, 21 bars, looper 6, same "uneven section" warning | passed |
| A file saved by the official tool reads here with its tempo, beats, meter and loop end | passed |

## Desktop apps
| Check | Status |
|---|---|
| Packaged Linux build (same packaging config) smoke test | passed |
| 1.0.1 macOS universal build (GitHub Intel Mac runner): ad-hoc signature verifies, binary holds arm64 + x86_64, smoke test opens and saves a loop, DMG mounts and holds the app | passed (Release run for v1.0.1) |
| 1.0.1 Windows build: unpacked-app smoke test, silent install, Start-menu shortcut, installed-app smoke test, silent uninstall | passed (Release run for v1.0.1) |
| 1.0.1 release files downloaded from GitHub; every SHA-256 matches `SHA256SUMS.txt`; Mac ZIP holds a universal (arm64 + x86_64) app; both Windows files are NSIS executables | passed (14 Dec 2026) |
| The smoke test on Apple Silicon hardware (the Intel runner runs the x86_64 half) | not tested |
| Native dialogs clicked by a person on a real Mac / Windows PC | not tested |

Note: the first attempt to build 1.0.0 never got a GitHub Apple Silicon Mac runner ("capacity constraints") and nothing was
published. 1.0.1 is the first release with desktop files; the Mac build now runs on Intel runners and still produces a
universal app.

## Not tested
- Playback of saved files on a real K.O.-AMP 35 with the K.O.-PEDAL looper (no hardware in the test setup).
- The USB Configurator's `playback.json` on a real K.O.-AMP 35 (settings match TE's published guide; the name is community-confirmed; no hardware to confirm).
- Whether each side of the drive (A and B) needs its own `playback.json` (not documented).
- Cross-machine project transfer: not applicable; the only thing this tool writes is the WAV itself, which is the
  same bytes on every platform (the same code writes it everywhere).
- iOS Safari and Firefox by hand.

## 1.2.1 clean-room rewrite (14 Dec 2026)
| Check | Status |
|---|---|
| No Teenage Engineering code: no files, libraries, WebAssembly, fonts or images from TE; every TE interface phrase replaced; loop arithmetic and loop-file writer rewritten with this project's own rules and structure (see REFERENCE-NOTES.md) | done |
| The rewritten loop-file writer produces byte-identical files to 1.2.0 for 16- and 24-bit sources, odd tempos, extra chunks, and re-saving a saved loop | passed |
| Full test suite (41 tests), browser checks of both stages, desktop smoke test | passed |
