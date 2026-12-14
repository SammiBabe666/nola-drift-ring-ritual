# Third-party notices

## Browser edition
The browser edition has **no third-party code**. Everything in `src/` is original to this project:
the WAV/AIFF reader and writer, the 48 kHz converter, the tempo detector and the interface.

## Desktop editions (macOS, Windows)
The desktop apps are the browser edition running inside **Electron**.

| Component | License | Notes |
|---|---|---|
| [Electron](https://github.com/electron/electron) | MIT | bundled runtime; its license ships in the app as `LICENSE.electron.txt` |
| Chromium and its dependencies | BSD-3-Clause and others | bundled with Electron; full list ships in the app as `LICENSES.chromium.html` |

## Build tools (not shipped in the apps)
| Component | License |
|---|---|
| [electron-builder](https://github.com/electron-userland/electron-builder) | MIT |
| GitHub Actions: actions/checkout, setup-node, upload-artifact, download-artifact | MIT |
| [softprops/action-gh-release](https://github.com/softprops/action-gh-release) | MIT |

To list every package installed for building, with its license: `npx license-checker --summary` (after `npm ci`).

## Not included
No Teenage Engineering code, firmware, sounds, samples, fonts, graphics or trademarks are included.
The K.O.-AMP 35 loop file layout (a WAV with standard `smpl` and `acid` chunks) was matched by observing
what the official web tool reads and writes, for compatibility, and implemented independently.
