# USB Configurator guide

Stage 2 of Nola Drift Ring Ritual: the **K.O.-AMP 35 USB Configurator**.

- Browser: [fx.noladrift.com/ring-ritual/app/usb/](https://fx.noladrift.com/ring-ritual/app/usb/)
- Desktop apps: the **stage 2 · configure your usb** button at the top, or **Go → Stage 2** (Ctrl/Cmd + 2).

## 1. What it does
The K.O.-AMP 35's USB drive keeps a small settings file. The amp reads it to decide how to play the drive. The
configurator lets you pick those settings with switches and a slider, checks them, and gives you the file. You don't
need to know any JSON.

It does **not** touch your audio, and it does **not** change your amp or your drive by itself. You copy the file onto
the drive yourself (section 7).

## 2. When to use it
```
stage 1 · prepare your audio      →      stage 2 · configure your usb
ring ritual: loops and export             this guide: playback settings file
```
Normally you prepare your loops in stage 1 first, then come here. If your audio is already ready, you can open stage 2
straight away. Nothing in stage 2 needs stage 1 to be run again.

## 3. What each setting means
Every setting and value comes from Teenage Engineering's K.O.-AMP 35 user guide, section 15.2 "usb–drive" → "json file".

| Setting | Choices | Default | What it does |
|---|---|---|---|
| **autoplay** | on / off | on | **On:** plug the drive in and it plays straight away. **Off:** it waits; press the amp's mode button to start playback. |
| **shuffle** | on / off | off | **On:** tracks play in a random order. Teenage Engineering says this applies to both the A side and the B side. |
| **volume** | 0 to 100 | 90 | How loud the drive plays compared with the amp's other inputs. 0 is the lowest, 100 the highest. |
| **playmode** | loop / oneshot / normal | loop | What happens when the track that's playing reaches its end (see below). |

Playmode, in Teenage Engineering's words, put simply:
- **loop**: the track is played repeatedly.
- **oneshot**: the track plays to the end, then playback stops.
- **normal**: the track plays to the end, then the next track plays automatically.

## 4. USB-wide settings and track behaviour (the important part)
The settings file holds **one shared set of settings for the whole drive**. It is not a list of settings for each loop.

- **A · USB-wide playback settings: autoplay, shuffle, volume.** One value for everything on the drive.
- **B · Track playback behaviour: playmode.** A rule for what happens when *whichever track is playing* reaches its
  end. It's the same rule for every track.

So you can't make one track loop and another play once, or give one track a different volume. The documented format
has no place to say that. If you add your tracks to the optional list on the page, every row shows the same shared
settings so you can see this for yourself.

## 5. Why "loop" repeats the current track, not the whole collection
**Loop** means: when the track that's playing reaches its end, that same track starts again, until you change it.

It does **not** mean all your loops play at the same time, and it does **not** join everything on the drive into one
long piece that repeats. To move to the next track while looping, press the amp's **mode** button once (press it
twice for the previous track; hold it to stop).

## 6. How to download the file
1. Set the four settings. The sentence under **what your drive will do** is written from your choices: read it.
2. Check the **file name on your drive** box (section 7).
3. Press **download .json**. Desktop app and Chrome/Edge open a save window (you can pick the USB drive directly).
   Safari and Firefox put it in Downloads. Phones open the share sheet.

Also on the page:
- **copy json** puts the text on your clipboard, for pasting into the existing file.
- **open the drive's file** loads the settings file that's already on your drive, shows its settings, and keeps its
  exact name for saving. Anything in it that isn't one of the four documented settings, or isn't an allowed value, is
  listed on screen before you save. Nothing is changed quietly.
- **reset to defaults** goes back to autoplay on, shuffle off, loop, volume 90.

If the volume box holds something that isn't a whole number from 0 to 100, the page says what's wrong and won't save
until you fix it. It never rounds or clamps the number for you.

## 7. Where to put the file
What Teenage Engineering's guide says: the settings live in a **.json file in the root folder** of the USB drive (the top
level, not inside another folder), and you adjust playback by changing that file.

1. Plug the drive into your computer and **back up** the .json file in its top folder.
2. **Replace** it with your new file: same name, same place.
3. Copy your audio onto the drive the way you normally do. Teenage Engineering lists mp3, wav and aiff.
4. Eject the drive safely and plug it into the amp's ep-plug port.

The guide does not print the settings file's name, so the configurator doesn't guess one. The download name starts as
`usb-playback-settings.json` only as a placeholder: type your drive's file name in the box, or use **open the drive's
file** so the name is copied for you.

## 8. What it can't do (yet)
- **Per-track or per-loop settings.** The documented format has one value per setting for the whole drive.
- **Folder layout.** Teenage Engineering doesn't document which folders hold the A side and the B side, so the
  configurator gives no folder instructions and doesn't build a ZIP of a ready-made drive.
- **Hardware confirmation.** The file matches Teenage Engineering's published guide exactly, but it hasn't been tried on
  a real K.O.-AMP 35 by this project yet.

## A little about JSON
JSON is a plain-text way of writing settings that devices can read. A **name** says what's being set, a **value**
says how: `"playmode": "loop"`. It holds settings, never audio. The configurator writes it for you, correctly formatted.
On the page, the **understanding json** button explains this in more detail.
