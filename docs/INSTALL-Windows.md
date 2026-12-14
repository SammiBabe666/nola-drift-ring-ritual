# Installing on Windows

Windows 10 or 11, 64-bit. You don't need to install anything else.

## Installer (recommended)
1. Download `Nola-Drift-Offline-Loopset-<version>-win-x64-setup.exe`.
2. Run it. Choose where to install it (or keep the default) and whether you want a desktop shortcut.
3. Start it from the **Start menu** → *Nola Drift Offline Loopset*.

To uninstall: **Settings → Apps → Installed apps → Nola Drift Offline Loopset → Uninstall**.

## Portable
`…-win-x64-portable.exe` runs without installing. Put it anywhere (even on a USB stick) and double-click it.
It starts a little slower than the installed version because it unpacks itself each time.

## "Windows protected your PC" (SmartScreen)
Unless the release notes say *signed*, the app isn't signed with a paid code-signing certificate, so SmartScreen
may warn you the first time. Click **More info → Run anyway**. Check the download against the SHA-256 checksum on
the release page if you want to be sure: `Get-FileHash <file>` in PowerShell.

## Offline
The app never needs the internet. Install it, disconnect, keep working.
