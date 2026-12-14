# Troubleshooting

**"this track won’t open: this track is only … seconds"** — tracks must be at least 5 seconds long, enough for one loop.

**"this file type can't be read here"** — your browser can't decode that format. Save it as WAV and try again.
WAV and AIFF always work.

**"compressed wav files are not supported"** — some WAVs hold compressed audio (ADPCM, µ-law…). Export it as
plain PCM WAV from your audio program.

**The tempo is double or half what it should be** — press ×2 or ½. Tempo finders often hear every other beat.

**"no steady beat heard, so set the tempo by ear"** — the track has no clear beat (ambient, drones, speech). It starts at 120; set the
looper length by ear, or check the tempo another way and use ½ / ×2 to get close.

**"the loops don't line up"** — choose a looper length that divides the total bars evenly.

**The save button is greyed out** — the loop is longer than 20 seconds. Make the looper length shorter.

**No sound when I press play** — check the volume knob and your system output. On iPhone, the ring/silent switch can
mute web audio.

**The offline light never turns green** — private windows can't store offline files, and some browsers block it
when storage is nearly full. Free some space or use a normal window, then reload once while online.

**macOS says the app can't be opened** — see [INSTALL-macOS.md](INSTALL-macOS.md#apple-could-not-verify-the-first-time).
**Windows SmartScreen warning** — see [INSTALL-Windows.md](INSTALL-Windows.md#windows-protected-your-pc-smartscreen).

# Known limitations
- Hardware playback on a real K.O.-AMP 35 has not been tested by this project's automated checks; file
  the file's loop data is checked against a known-good loop file (see [TESTING.md](TESTING.md)).
- Tempo detection is tuned for music with a beat; very rubato or beatless material may need manual ½ / ×2.
- MP3/FLAC/OGG/M4A support depends on the browser (desktop apps: Chromium decoders: MP3, FLAC, OGG, M4A/AAC all work).
- Unsigned builds show a first-run warning on macOS and Windows until code-signing certificates are added.
- Linux desktop builds aren't published (the browser edition works on Linux).
