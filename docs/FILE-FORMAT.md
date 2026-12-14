# Loop file format

A prepared loop is a standard RIFF/WAVE file that any audio program can play, with two extra standard chunks.

| | |
|---|---|
| Sample rate | 48 000 Hz |
| Encoding | integer PCM, 16-bit or 24-bit (24-bit when the source had 24 bits or more), mono or stereo |
| Length | a whole number of loops when the looper length divides the total bars; otherwise the full source length |
| Name | `<name>_<tempo rounded>bpm_<looper length>bar-loop.wav`; an earlier suffix (also the 1.0–1.2 `…_<n>bars` form) is replaced, not stacked |

## Chunks, in order
`fmt ` → any other chunks of the source file (e.g. `LIST`, `bext`), unchanged → `data` → `smpl` → `acid`.
Old `smpl` and `acid` chunks from the source are dropped and replaced.

### `smpl` (60 bytes of data)
| offset | field | value |
|---|---|---|
| 0 | manufacturer | 0 |
| 4 | product | 0 |
| 8 | sample period (ns) | round(10⁹ / 48000) = 20833 |
| 12 | MIDI unity note | 60 |
| 16 | pitch fraction | 0 |
| 20 | SMPTE format / offset | 0 / 0 |
| 28 | number of loops | 1 |
| 32 | sampler data | 0 |
| 36 | loop cue id | 0 |
| 40 | loop type | 0 (forward) |
| 44 | loop start (sample) | 0 |
| 48 | loop end (sample) | looper length in samples |
| 52 | fraction / play count | 0 / 0 |

### `acid` (24 bytes of data)
| offset | field | value |
|---|---|---|
| 0 | flags | 8 |
| 4 | root note | 60 |
| 6 | (unused) | 0 |
| 8 | (unused float) | 0 |
| 12 | number of beats | total bars × beats per bar |
| 16 | meter denominator | 4 |
| 18 | meter numerator | 3 or 4 |
| 20 | tempo (float32) | the exact tempo of the saved loop |

## The arithmetic
```
loop samples  = round(looper bars × beats per bar × 60 / tempo × 48000)
saved samples = (total bars / looper bars) × loop samples      when looper bars divides total bars
              = source samples                                 otherwise
stored tempo  = looper bars × beats per bar × 60 × 48000 / loop samples
```
The stored tempo is recalculated from the rounded loop length, so the looper's idea of the tempo matches the
file to the sample.

## Compatibility checks
- Files written by this tool load in the official web tool with "bpm from file" and the same tempo, meter, total
  bars and looper length.
- Files saved by the official web tool load here with their tempo, meter, bars and loop kept.
- For the same track and settings the two produce the same loop end, length, tempo and file name
  (see `tests/loopmath.test.mjs` and [REFERENCE-NOTES.md](REFERENCE-NOTES.md)).

Whether the K.O.-AMP 35 hardware itself plays a given file is not something this repository can test automatically;
see [TESTING.md](TESTING.md).
