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
| Same loop end, length, stored tempo and name as the official web tool for the same settings | passed | `tests/loopmath.test.mjs` |
| 44.1/22.05/32/96 kHz → 48 kHz accuracy; aliasing removed when going down | passed | `tests/dsp.test.mjs` |
| Tempo detection (90, 100, 120, 128, 140, 87.5 bpm patterns; silence refused) | passed | `tests/dsp.test.mjs` |
| Load pipeline: conversion, float WAV, AIFF, decoded audio, <10 s refused | passed | `tests/dsp.test.mjs` |
| Browser build caches every file; no outside requests; hub build carries GTM correctly | passed | `tests/build.test.mjs` |
| Desktop app (Linux, xvfb): opens a file, analyses, saves through the native save handler, file checked | passed | CI `ND_LOOPSET_SMOKE` |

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
- Cross-machine project transfer: not applicable; the only thing this tool writes is the WAV itself, which is the
  same bytes on every platform (the same code writes it everywhere).
- iOS Safari and Firefox by hand.
