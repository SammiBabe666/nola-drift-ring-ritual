#!/usr/bin/env node
// Builds the browser edition from src/.
//   node scripts/build-web.mjs            -> dist/web  (plain: desktop app and any static host)
//   node scripts/build-web.mjs --hub      -> dist/hub  (for fx.noladrift.com/ring-ritual/app/: adds the Nola Drift
//                                                       Google Tag Manager container, privacy banner and canonical
//                                                       to every page: stage 1 and stage 2, the usb configurator)
// No bundler: the source files are copied as they are, and the service worker gets its file list and version.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const hub = process.argv.includes('--hub');
const OUT = join(ROOT, 'dist', hub ? 'hub' : 'web');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
export const HUB_URL = 'https://fx.noladrift.com/ring-ritual/app/';
const GTM = 'GTM-NVW5WT8J';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'src'), OUT, { recursive: true });

const files = [];
(function walk(d) {
  for (const f of readdirSync(d).sort()) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p); else files.push(relative(OUT, p).split(sep).join('/'));
  }
})(OUT);

// Every page gets the same treatment: stage 1 (index.html) and stage 2, the usb configurator (usb/index.html).
const PAGES = files.filter((f) => f.endsWith('.html'));
for (const page of PAGES) writeFileSync(join(OUT, page), finishPage(readFileSync(join(OUT, page), 'utf8'), page));

function finishPage(html, page) {
  if (hub) {
    const og = page === 'index.html'
      ? ['Nola Drift Ring Ritual', 'Prepare your own loops for the K.O.-AMP 35 looper, offline.']
      : ['Nola Drift Ring Ritual · USB Configurator', 'Make the playback settings file for the K.O.-AMP 35 USB drive, explained in plain words.'];
    const head = `<!-- Consent defaults: must run before Google Tag Manager (see /hub/consent.js) -->
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});
gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
(function(m){if(m){var v=m[1];gtag('consent','update',{analytics_storage:v,ad_storage:v,ad_user_data:v,ad_personalization:v});}})(document.cookie.match(/(?:^|;\\s*)nd_consent=(granted|denied)/));</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM}');</script>
<!-- End Google Tag Manager -->
<link rel="canonical" href="${HUB_URL}${page}">
<meta property="og:title" content="${og[0]}">
<meta property="og:description" content="${og[1]}">
<meta property="og:image" content="${HUB_URL}icons/icon-512.png">`;
    const body = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
    return html.replace('<!--HUB_HEAD-->', head).replace('<!--HUB_BODY-->', body)
      .replace('</body>', '<script src="/hub/consent.js?v=2" data-theme="dark" defer></script>\n</body>');
  }
  // no analytics, no outside connections at all
  return html.replace('<!--HUB_HEAD-->\n', '').replace('<!--HUB_BODY-->\n', '')
    .replace(/ https:\/\/www\.googletagmanager\.com/g, '').replace(/ https:\/\/[^ ;"]*google[^ ;"]*/g, '')
    .replace(/; frame-src[^;"]*/, '');
}

const assets = files.filter((f) => f !== 'sw.js').map((f) => `./${f}`);
assets.unshift('./', ...PAGES.filter((p) => p.endsWith('/index.html')).map((p) => `./${p.slice(0, -'index.html'.length)}`));
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(OUT, f)));
const version = `${pkg.version}-${hash.digest('hex').slice(0, 10)}`;
const sw = readFileSync(join(OUT, 'sw.js'), 'utf8')
  .replace('__BUILD_VERSION__', version)
  .replace('__ASSET_LIST__', JSON.stringify(assets, null, 2))
  .replace('__OPTIONAL_LIST__', JSON.stringify(hub ? ['/hub/consent.js?v=2'] : []));
writeFileSync(join(OUT, 'sw.js'), sw);
writeFileSync(join(OUT, 'build.json'), JSON.stringify({ name: pkg.name, version: pkg.version, build: version, edition: hub ? 'hub' : 'web' }, null, 2) + '\n');
console.log(`built ${relative(ROOT, OUT)} · ${files.length} files · ${version}`);
