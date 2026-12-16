<p align="center"><img src="build/icon.png" width="120" alt=""></p>

# Nola Drift Ring Ritual

**Prepare your own loops for the K.O.-AMP 35 looper. Offline, on macOS, Windows or in your browser.**

Load a track, choose how many bars the looper repeats, and save a 48 kHz WAV that the K.O.-AMP 35
looper locks onto. It's an original Nola Drift tool, written from scratch with its own rules, and it keeps working
with the internet switched off. It contains no Teenage Engineering code
([self-audit and compliance note](COMPLIANCE.md)).

> A tool you can take into the dark, disconnect from the world, and still make something beautiful.

**Get it:** [fx.noladrift.com/ring-ritual.html](https://fx.noladrift.com/ring-ritual.html) · [all releases](https://github.com/SammiBabe666/nola-drift-ring-ritual/releases)

| Edition | Download | Guide |
|---|---|---|
| macOS (Apple Silicon and Intel) | `…-mac-universal.dmg` or `.zip` | [docs/INSTALL-macOS.md](docs/INSTALL-macOS.md) |
| Windows 10/11 (64-bit) | `…-win-x64-setup.exe` (installer) or `…-portable.exe` | [docs/INSTALL-Windows.md](docs/INSTALL-Windows.md) |
| Browser (any modern browser, installable) | [fx.noladrift.com/ring-ritual/app/](https://fx.noladrift.com/ring-ritual/app/) | [docs/INSTALL-browser.md](docs/INSTALL-browser.md) |

## Two stages
| | |
|---|---|
| **Stage 1 · Prepare your audio** | Ring Ritual: make loops the looper locks onto, and save them. |
| **Stage 2 · Configure your USB** | The K.O.-AMP 35 USB Configurator: make the drive's playback settings file, `playback.json` (autoplay, shuffle, playmode, volume), without writing any JSON. Use it after stage 1, or on its own if your audio is ready. [Guide](docs/USB-CONFIGURATOR.md) |

The settings file is **one shared set of settings for the whole drive**, not a setting per loop.

## Stage 1 in three steps
1. **Load track** — a WAV (AIFF, MP3, FLAC also work where your system can read them), at least 5 seconds long.
   It's converted to 48 kHz if it isn't already. The tempo is read from the file or found by listening.
2. **Set the looper length** in bars. Aim for 5–20 seconds; the screen warns you when it's too long to save, very
   short, or when the track isn't a whole number of loops.
3. **Save to USB drive** — you get `yourtrack_120bpm_4bar-loop.wav`. Put it on the USB drive.

Adjust if needed: beats per bar (3 or 4), the found tempo (half or double, 30–300 bpm), total bars.
Full guide: **[docs/USER-MANUAL.md](docs/USER-MANUAL.md)**. Then, if you want to change how the drive plays: **stage 2**, [docs/USB-CONFIGURATOR.md](docs/USB-CONFIGURATOR.md).

## Documentation
- [User manual](docs/USER-MANUAL.md) · [USB Configurator guide](docs/USB-CONFIGURATOR.md) · [Offline use](docs/INSTALL-browser.md#offline) · [Troubleshooting and known limitations](docs/TROUBLESHOOTING.md)
- [Loop file format](docs/FILE-FORMAT.md) · [How it's built](docs/ARCHITECTURE.md) · [Reference notes](docs/REFERENCE-NOTES.md)
- [Development and releases](docs/DEVELOPMENT.md) · [Testing report](docs/TESTING.md) · [Release notes](docs/release-notes/)

## License
Original code: [MIT](LICENSE). Nola Drift name, wordmark and artwork © Nola Drift. See [third-party notices](THIRD_PARTY_NOTICES.md).

*Nola Drift Ring Ritual is an independent community passion project. It is not affiliated with, sponsored by,
or endorsed by Teenage Engineering. All product names and trademarks belong to their respective owners. Licensing
the original code grants no rights to Teenage Engineering firmware, software, branding or other intellectual property.*
