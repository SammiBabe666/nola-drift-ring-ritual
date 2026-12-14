# Installing on macOS

Works on Apple Silicon (M1 and later) and Intel Macs, macOS 11 Big Sur or newer. One universal app runs natively on both.

## DMG (recommended)
1. Download `Nola-Drift-Offline-Loopset-<version>-mac-universal.dmg` from the
   [FX Hub](https://fx.noladrift.com/loopset.html) or the [releases page](https://github.com/SammiBabe666/ND-TE-unofficial-offline-loopset-tool-/releases).
2. Open it and drag **Nola Drift Offline Loopset** into **Applications**.
3. Open it from Applications.

## ZIP
Download `…-mac-universal.zip`, double-click to unzip, and move the app into Applications.

## "Apple could not verify…" the first time
Unless the release notes say *signed and notarized*, the app is not signed with an Apple Developer ID
(that costs a yearly fee). macOS will stop it the first time:

1. Try to open the app once and close the warning.
2. Open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to
   *"Nola Drift Offline Loopset" was blocked*.
3. Confirm with your password. From then on it opens normally.

(On macOS 14 and older you can also Control-click the app → **Open** → **Open**.)

Every release lists SHA-256 checksums, so you can check your download: `shasum -a 256 <file>` in Terminal.

## Offline
The app never needs the internet. Install it, disconnect, keep working.

## Removing it
Drag the app to the Trash. Its one settings file (your last save folder) is in
`~/Library/Application Support/Nola Drift Offline Loopset/`.
