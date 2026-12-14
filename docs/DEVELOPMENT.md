# Development and releases

Requires Node.js 20+.

```sh
npm ci                 # install (Electron and electron-builder are the only dependencies, both dev-only)
npm test               # unit tests: codec, loop math, converter, tempo detector, builds
npm run serve          # browser edition at http://localhost:8123/
npm start              # desktop app from source
npm run dist:mac       # on a Mac: universal DMG + ZIP into release/
npm run dist:win       # on Windows: installer + portable EXE into release/
```

## Desktop smoke test
Runs the real app, opens a file the way "Open With" does, saves through the real save handler and checks the file:
```sh
node scripts/make-test-wav.mjs smoke-in.wav
ND_RITUAL_SMOKE=$PWD/smoke-in.wav ND_RITUAL_SMOKE_OUT=$PWD/smoke-out.wav npx electron .
# prints: ND_SMOKE {"ok":true,...}   (exit code 0 / 1; ND_RITUAL_SMOKE_REPORT=file.json also writes it to a file)
```

## Releasing
1. Bump `version` in `package.json` **and** `src/version.js` (a test checks they match).
2. Add `docs/release-notes/vX.Y.Z.md`.
3. Commit, then tag and push: `git tag vX.Y.Z && git push origin main vX.Y.Z`.

The **Release** workflow then: checks the tag matches the version → runs the tests → builds the browser edition →
builds and checks macOS (universal signature + both architectures + smoke test + DMG mounts) → builds and checks
Windows (smoke test, silent install, Start-menu shortcut, installed-app smoke test, silent uninstall) → only if all
of that passes, publishes a GitHub release with the DMG, ZIP, setup EXE, portable EXE, browser ZIP and
`SHA256SUMS.txt`. A failure anywhere publishes nothing.

The FX Hub page reads the latest release from GitHub when it loads, so new versions appear there without editing
the hub. The browser edition on the hub is updated by copying `dist/hub/` into the hub repository's `ring-ritual/app/`.

## Signing (optional)
Add repository secrets (Settings → Secrets and variables → Actions); never commit certificates.
- macOS (Developer ID + notarization): `MAC_CSC_LINK` (base64 .p12), `MAC_CSC_KEY_PASSWORD`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`.
- Windows (Authenticode): `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`.

Without them, macOS builds are ad-hoc signed (they run on Apple Silicon; Gatekeeper asks once) and Windows builds
are unsigned (SmartScreen may warn). The release notes state which applies.
