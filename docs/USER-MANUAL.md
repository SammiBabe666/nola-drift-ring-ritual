# User manual

The K.O.-AMP 35 plays tracks from the USB drive, and its looper can lock onto them. This tool turns any
track into a file the looper understands: a 48 kHz WAV that knows its own tempo and where the loop wraps around.
You don't need to know any music theory to use it. Every number is something you can hear.

## The screen and the keys

```
 ┌──────────── controls ────────────┐   ┌──────────────── oracle screen ────────────────┐
 │ [ load track ]                   │   │ 7.500 sec loop   4 bars looper   30.0 sec saved│
 │ looper length   [◀]  4 bars [▶]  │   │ ▐▌▐▌▐▌▐▌│▐▌▐▌▐▌▐▌┊▐▌▐▌▐▌▐▌┊▐▌▐▌▐▌▐▌│             │
 │ beats per bar   [3]   4/4   [4]  │   │ └ violet: one loop  ┊ dashes: each repeat      │
 │ tempo           [½] 128.00 [×2]  │   │                     │ cream line: end of file  │
 │ total bars      [◀]   16    [▶]  │   └───────────────────────────────────────────────┘
 │ [ detect tempo ]                 │
 └──────────────────────────────────┘
 [ ▶ play ]   hear: (whole file) (one loop)   ( volume knob )   [ save to usb drive ]
```

## Step by step

### 1. Load a track
Press the big cream **load track** key (with the moth), or drop a file anywhere on the window.
- WAV works everywhere. AIFF works everywhere too. MP3, FLAC, OGG and M4A work where your browser or computer can
  play them.
- The track must be **at least 5 seconds** long (enough for one loop).
- If it isn't a 48 kHz WAV already, it's converted. Your original file is never changed.
- The tempo is read from the file if it has one ("tempo from file"), otherwise the tool listens and finds it
  ("tempo detected"). If it can't find a beat, it starts at 120 and tells you.

### 2. Listen
Press **play** (or the space bar). You hear the file as it will be saved, looping. The bright line moving across
the screen is where you are.
- **hear: whole file** loops the whole saved file.
- **hear: one loop** loops only the violet part: exactly what the looper will repeat.
- Turn the **volume** knob by dragging up or down, with the mouse wheel, or with the arrow keys. Double-click to
  reset it. Volume only affects what you hear, never the saved file.

### 3. Set the looper length
**Looper length** is how many bars the looper repeats. Use ◀ and ▶. Ring Ritual suggests one when the track opens:
a length between 5 and 20 seconds that repeats a whole number of times across the track if it can, a usual phrase
length (1, 2, 4, 8… bars) if it can, and otherwise the one closest to 10 seconds. Changing **total bars** keeps your
looper length.
The big violet number on the screen is that length in seconds.

- **5 to 20 seconds** is the sweet spot.
- **"too long for the looper"** (red): you can't save until the loop is under 20 seconds.
- **"a very short loop"** (amber): under 5 seconds. You can save, but it may feel cramped.
- **"the loops don't line up"** (amber): the looper length doesn't fit into the track a whole number of
  times. You can save, but the looper slowly slips out of step with the track. Pick a length that divides the
  total bars (for 16 total bars: 1, 2, 4, 8 or 16).

### 4. Adjust if the numbers look wrong
You only need these when the loop doesn't sound right.

- **Beats per bar: 3 or 4.** Count along with the track. If it feels like *one‑two‑three‑four, one‑two‑three‑four*
  (most music), press **4**. If it sways like *one‑two‑three, one‑two‑three* (a waltz), press **3**.
- **Tempo: ½ or ×2.** The tempo finder sometimes hears every other beat, or twice as many beats. If the violet
  loop feels twice too short, press **×2**; twice too long, press **½**. You can press them as often as you
  need, anywhere from 30 to 300 bpm.
- **Total bars: ◀ ▶.** How long the track is, in bars. Every bar that has started counts, unless less than one beat
  of it is left (that's a tail, not a bar). Normally right on its own; nudge it if the track has a
  long silent tail or a pickup at the start.
- **Detect tempo** listens to the track again and resets the tempo to what it hears.

### 5. Save to USB drive
Press **save to usb drive** (or **S**). The file is named like `mytrack_120bpm_4bar-loop.wav`
(the tempo and the looper length are in the name).

- **Desktop app:** a save window opens. Pick your USB drive. Next time it remembers where you saved.
- **Chrome / Edge on a computer:** a save window opens too; pick the USB drive.
- **Safari / Firefox:** the file goes to your Downloads folder; copy it to the USB drive.
- **Phone / tablet:** the share sheet opens: save it to Files, then copy it over.

When the looper length fits the track evenly, the saved file is trimmed (or has a little silence added at the end)
so it's exactly a whole number of loops. Otherwise the audio is saved at its full length.

### 6. Next: stage 2 (optional)
To change how the drive plays your tracks (autoplay, shuffle, loop / oneshot / normal, volume), press
**stage 2 · configure your usb** at the top. See the [USB Configurator guide](USB-CONFIGURATOR.md).

## Keyboard
| key | does |
|---|---|
| space | play / stop |
| O (or Ctrl/Cmd+O) | load track |
| S (or Ctrl/Cmd+S) | save to usb drive |
| [ and ] | looper length down / up |
| - and = | total bars down / up |
| 3 and 4 | beats per bar |
| H / D | half / double tempo |
| T | detect tempo |
| L | hear whole file / one loop |
| Esc | close the file |
| ? | help |

## Privacy
Nothing you load leaves your device. The desktop apps make no network connections. The browser edition on
fx.noladrift.com counts visits with the same Google Tag Manager setup as the rest of the FX Hub (with a privacy
choice banner); it never sends your audio anywhere.
