# USB Configurator guide

Stage 2 of Nola Drift Ring Ritual: the **K.O.-AMP 35 USB Configurator**.

- Browser: [fx.noladrift.com/ring-ritual/app/usb/](https://fx.noladrift.com/ring-ritual/app/usb/)
- Desktop apps: the **stage 2 · configure your usb** button at the top, or **Go → Stage 2** (Ctrl/Cmd + 2).

## 1. What it does
The K.O.-AMP 35's USB drive reads a small settings file called **`playback.json`** from the top level (root) of the
drive. The amp uses it to decide how to play the drive. The configurator lets you pick those settings with switches and
a slider, checks them, and gives you the file. You don't need to know any JSON.

It does **not** touch your audio, and it does **not** change your amp or your drive by itself. You copy the file onto
the drive yourself (section 7).

## 2. Two stages, two different jobs
```
stage 1 · loop set preparation       →      stage 2 · usb playback configuration
ring ritual: loops for the looper            this guide: playback.json
```
- **Stage 1 (Loop Set preparation)** prepares audio loops for the K.O.-AMP 35's **looper**, so they stay in sync with
  the backing track.
- **Stage 2 (USB playback configuration)** controls **how the drive plays** the tracks stored on it.

They are different functions. **You don't have to put every audio file through stage 1 just to make it play.**
Teenage Engineering's guide says ordinary audio files on the drive loop on their own and can be used to play along
with. Only files that need to sync with the amp's looper must be prepared in stage 1.

## 3. What each setting means
These four settings, their values and their defaults come from Teenage Engineering's K.O.-AMP 35 user guide, section
15.2 "usb–drive" → "json file".

| Setting | Choices | Default | What it does |
|---|---|---|---|
| **autoplay** | on / off | on | Whether playback starts by itself when the drive is plugged in. **Off:** nothing plays until you press the amp's mode button once. |
| **shuffle** | on / off | off | Randomizes the track order across **both USB sides**, the A side and the B side. |
| **volume** | 0 to 100 | 90 | The drive's playback level, compared with the amp's other inputs. |
| **playmode** | loop / oneshot / normal | loop | What happens when the current track finishes (section 4). |

## 4. The three playmodes, in plain words
- **loop**: the track that's playing **repeats**. It keeps repeating until you change tracks yourself with the amp's
  mode button (press once for the next track, twice for the previous one). It does **not** mean the whole drive plays
  as one continuous loop.
- **oneshot**: the selected track plays **once**, to the end, and then playback **stops**.
- **normal**: the current track plays to the end, then the **next track starts automatically**.

Want the drive to play through all its tracks? Choose **normal**, not loop.

## 5. USB-wide settings, not per-track settings (the important part)
`playback.json` holds **one shared set of settings for the whole drive**. It is not a list of settings for each file.

- **autoplay, shuffle and volume** describe the drive as a whole.
- **playmode** is one rule for what happens when *whichever track is playing* finishes. It's the same rule for every
  track.

So you can't make one track loop and another play once, or give one track a different volume. The documented format
has no place to say that. If you add your tracks to the optional list on the page, every row shows the same shared
settings so you can see this for yourself.

## 6. The live preview and "what your drive will do"
Above the preview the page shows the file's name, **playback.json**, and the note: *"This is your K.O.-AMP 35 USB
playback configuration. It contains playback instructions, not audio files."* The preview below it is the exact file
you'll get, and it changes the moment you change a setting. With the defaults:

```json
{
  "autoplay": true,
  "shuffle": false,
  "playmode": "loop",
  "volume": 90
}
```

**What your drive will do** turns your choices into plain sentences, for example:
- loop: *"Your current track will repeat until you manually change tracks."*
- oneshot: *"Your current track will play once and then stop."*
- normal: *"Your current track will finish and the next track will start automatically."*

It also says whether playback starts by itself (autoplay), whether the order is randomized across both sides
(shuffle), and the volume.

### Download, copy, open
- **download playback.json** always saves a file named exactly `playback.json` (never `playback.json.json`). Desktop
  app and Chrome/Edge open a save window (you can pick the USB drive directly). Safari and Firefox put it in Downloads.
  Phones open the share sheet. If your computer already has a `playback.json` in Downloads it may name the new one
  `playback (1).json`: rename it to `playback.json` before copying it to the drive.
- **copy json** puts the text on your clipboard, for pasting into an existing `playback.json`.
- **open an existing .json** loads a settings file you already have so you can inspect it. Anything that isn't one of
  the four documented settings, or isn't an allowed value, is listed on screen. If the file you opened has a
  different name, the page tells you; whatever you download is still named `playback.json`.
- **reset to defaults** goes back to autoplay on, shuffle off, loop, volume 90.

Before any file is offered, its text is generated, read back and checked: it is always valid JSON with exactly the four
settings. If the volume box holds something that isn't a whole number from 0 to 100, the page says what's wrong and
won't save until you fix it. It never rounds or clamps the number for you.

## 7. Putting it on the drive
1. Prepare your audio using Ring Ritual.
2. Download the generated `playback.json`.
3. Connect your USB drive to your computer.
4. Place `playback.json` directly in the **root directory** of the USB drive: the top level, not inside another
   folder. If a `playback.json` is already there, **back it up first**, then replace it.
5. Copy your prepared audio files onto the drive using the A-side and B-side layout your drive already has.
6. Safely eject the drive.
7. Connect the USB drive to the K.O.-AMP 35's EP-plug port.
8. Test playback.

Teenage Engineering's guide says the drive has an A side and a B side (flip the drive to hear the other side). It does
not document folder names or a directory layout, so the configurator doesn't invent any and doesn't build a ZIP of a
ready-made drive.

### Still getting an old file name?
The page saves itself in your browser so it works offline. If you used it before, an older saved copy can open first.
When a newer version is ready, a **new version · reload** button appears next to the offline light: tap it. Closing
every Ring Ritual tab and opening the page again also works. The footer shows the version you're on.

## 8. Why wasn't my USB playing correctly?
The right file name is one important requirement, but not the only one. Common mistakes:
- **The wrong JSON file name.** It needs to be exactly `playback.json`. Watch for `playback (1).json`, or a hidden
  extra ending such as `playback.json.txt` or `playback.json.json` (turn on "show file extensions" to check).
- **The file is inside a folder** instead of the root of the drive.
- **The JSON is incorrectly formatted.** A missing comma or quote can stop the file being read. Open it on the page to
  check it, or download a fresh one.
- **The playback mode doesn't match what you wanted.** Loop repeats one track; it doesn't play through the drive.
- **Loop Set preparation confused with USB playback configuration.** Stage 1 prepares loops for the looper; stage 2
  sets how the drive plays.
- **The drive wasn't safely ejected**, so the file may not have finished saving.

## 9. Where each piece of information comes from
| What | Source | Status |
|---|---|---|
| The four settings, their values, defaults and example | Teenage Engineering's K.O.-AMP 35 guide, 15.2 | Officially documented |
| What loop, oneshot and normal do; shuffle covering both sides; mode button presses | Teenage Engineering's K.O.-AMP 35 guide, 15 | Officially documented |
| A JSON file in the drive's root folder controls playback | Teenage Engineering's K.O.-AMP 35 guide, 15.2 | Officially documented |
| Ordinary audio files loop on their own; looper-synced files need loop set preparation | Teenage Engineering's K.O.-AMP 35 guide, 15 | Officially documented |
| The file's name is `playback.json` | Community-reported, r/teenageengineering: a user with playback problems confirmed naming the file `playback` resolved it | Community-confirmed, **not** printed in the official guide |
| Whether each side of the drive needs its own `playback.json` | Not documented | Unknown |
| The generated file working on a physical K.O.-AMP 35 | Not tested by this project | Untested |

## 10. What it can't do (yet)
- **Per-track or per-loop settings.** The documented format has one value per setting for the whole drive.
- **Folder layout.** Not documented, so no folder instructions and no ZIP of a ready-made drive.
- **Hardware confirmation.** This project hasn't tested the file on a real K.O.-AMP 35 yet.

## A little about JSON
JSON is a plain-text way of writing settings that devices can read. A **name** says what's being set, a **value**
says how: `"playmode": "loop"`. It holds settings, never audio. The configurator writes it for you, correctly formatted.
On the page, the **understanding json** button explains this in more detail.

*An independent community passion project. Nola Drift is not affiliated with, sponsored by, or endorsed by Teenage
Engineering.*
