// electron-builder afterPack hook.
// Without a Developer ID certificate, macOS apps are ad-hoc signed here (ND_ADHOC_SIGN=1), before the DMG and ZIP
// are made, so Apple Silicon Macs will run them. This is not notarization: Gatekeeper still asks the first time.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'darwin' || process.env.ND_ADHOC_SIGN !== '1') return;
  // a universal build packs x64 and arm64 first and merges them; sign only the merged app (Arch.universal = 4)
  if (context.arch !== 4) return;
  const app = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', app], { stdio: 'inherit' });
  console.log(`  • ad-hoc signed ${app}`);
};
