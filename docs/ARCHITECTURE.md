# How it's built

One code base, three editions. The browser edition *is* the instrument; the desktop apps run the same files.

```
src/
  index.html, styles.css      the instrument's face
  app.js                      controls, screen, keyboard, drag and drop, offline light
  player.js                   preview playback: source → volume → limiter → speakers
  platform.js                 open / save: desktop bridge, save picker, share sheet or download
  core/                       pure functions, no DOM, tested in Node
    wav.js                    WAV read/write, smpl + acid chunks, AIFF reader
    resample.js               any sample rate → 48 kHz (Kaiser-windowed sinc, polyphase)
    bpm.js                    tempo detection (onset envelope, autocorrelation, comb refinement)
    loopmath.js               bars, looper-length suggestion, warnings, controls, file names
    prepare.js                load pipeline: decode → convert → analyse
    dsp-worker.js             runs prepare/detect on a background thread
  sw.js, manifest.webmanifest offline support for the browser edition
electron/
  main.cjs                    desktop shell: serves src as app://loopset/, native dialogs, menu, smoke test
  preload.cjs                 the only bridge: openAudio, saveAudio, menu and "open with" events
scripts/build-web.mjs         copies src → dist/web (desktop + plain hosting) or dist/hub (FX Hub, adds GTM)
```

## Audio safety
The tool never generates or processes sound beyond conversion, so there is no feedback path. Preview output goes
through a fixed gain stage and a brick-wall limiter (−1.5 dB threshold, 20:1, 2 ms attack), so nothing louder than
the file itself can reach the speakers, and the volume knob is capped at unity. Non-finite samples are zeroed on
decode, converted audio is clamped on encode. The audio context resumes if the system suspends it.

## Offline
- **Desktop:** everything is inside the app. It makes no network requests; links open in your normal browser.
- **Browser:** the service worker caches every file of the build (the list and a content hash are written in at
  build time). The "offline ready" light turns green only after the worker confirms every file is in its cache.
  New versions install in the background and wait for you to press *reload*.

## Desktop security
Context isolation and the renderer sandbox are on, Node is off in the page, all permission requests are denied
(nothing is needed), navigation away from the app is blocked, and files are only read or written through the two
dialog-backed IPC calls.
