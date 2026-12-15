# Compliance note: self-audit for Teenage Engineering code

**Date:** 14 December 2026 · **Versions audited:** 1.0.0 to 1.2.0 · **Fixed in:** 1.2.1

Nola Drift Ring Ritual is an independent community tool. It must not contain or depend on Teenage Engineering's
code, files or wording. This note records a self-audit of that rule, what it found, and what was changed.

## How the audit was done
1. Searched every file in the repository for Teenage Engineering material: code, minified scripts, WebAssembly,
   fonts, images, copyright notices and package dependencies.
2. Compared Ring Ritual's source, function by function, with the public JavaScript of Teenage Engineering's
   K.O.-AMP 35 loop set web tool (teenage.engineering/apps/ep-35-loopset), which earlier versions had been read
   against to learn how that tool behaves.
3. Compared every on-screen phrase and message with the wording in that tool.

## What it found
**Original, no problems:**
- No Teenage Engineering files, libraries, WebAssembly, fonts, images or packages. Ring Ritual has no runtime
  dependencies at all.
- The audio engine (WAV/AIFF reading, the 48 kHz converter, tempo detection, playback), the interface, the artwork
  and the USB Configurator (stage 2) were written independently. Teenage Engineering's tool is built on different
  libraries and a different framework.

**Too close to Teenage Engineering's code (no line was pasted, but these were written by following it):**
- `src/core/loopmath.js`: the bar count, looper-length suggestion and first-settings rules restated TE's rules with
  the same structure and the same constants.
- `src/core/wav.js`: the loop-file writer and the chunk walker followed TE's approach, including its pad-byte check
  and its error messages.
- Several messages and the empty-screen instructions used TE's wording.

Following someone else's code this closely, even rewritten in different words, isn't independent work, so all of
it was replaced.

## What changed (1.2.1)
| Area | Change |
|---|---|
| Bar counting | New rule: every started bar counts unless less than one beat is left over (a tail) |
| Looper suggestion | New rule: lengths that fit 5–20 s, ranked by repeating evenly, then phrase length (1, 2, 4, 8… bars), then nearest 10 s |
| First settings | New rules for when a file's own tempo, beats and loop are trusted (to within a beat / a sixteenth note) |
| Tempo ½ and ×2 | Any number of times, within 30–300 bpm |
| Total bars | Changing it keeps the looper length |
| Shortest track | 5 seconds (one loop) |
| File names | `name_120bpm_4bar-loop.wav` |
| Loop-file writer | Rebuilt a different way around the public RIFF `smpl` and `acid` chunk layouts; padding follows the RIFF spec |
| Wording | Every message, warning and instruction rewritten |
| Docs | `docs/REFERENCE-NOTES.md` now says plainly how earlier versions were made and what changed |

## What is still shared, and why that's fine
Only facts the hardware needs, which aren't code: loop files are 48 kHz WAVs; the loop end, tempo, beats and time
signature go in standard `smpl` and `acid` chunks; loops run 5 to 20 seconds. Stage 2 uses the four settings that
Teenage Engineering publishes in its K.O.-AMP 35 user guide and cites that guide. Plain names for the controls
("looper length", "total bars") describe the device's own feature.

## Checks after the change
- 41 automated tests, browser checks of both stages (desktop and phone), and the desktop app test: all passed.
- For the same settings, the rewritten writer produces **byte-identical** loop files to 1.2.0, so loops made with any
  version behave the same on the amp.
- A final scan found none of Teenage Engineering's interface wording left.

## Keeping it that way
- Don't read, copy or translate Teenage Engineering's source code when changing Ring Ritual. Work from published
  guides, the file format specs, and what the device does.
- Cite official documentation where a setting or limit comes from it (as stage 2 does).
- Re-run this audit before any release that changes loop rules or file writing.

*Nola Drift Ring Ritual is not affiliated with, sponsored by, or endorsed by Teenage Engineering.*
