import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../src/version.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

test('version.js matches package.json', () => assert.equal(VERSION, pkg.version));

test('web build: every file is cached for offline, no outside connections', () => {
  execFileSync(process.execPath, [join(ROOT, 'scripts/build-web.mjs')]);
  const out = join(ROOT, 'dist/web'), sw = readFileSync(join(out, 'sw.js'), 'utf8'), html = readFileSync(join(out, 'index.html'), 'utf8');
  const list = JSON.parse(sw.match(/const ASSETS = (\[[\s\S]*?\]);/)[1]);
  for (const f of ['./', './index.html', './app.js', './styles.css', './core/wav.js', './core/dsp-worker.js', './manifest.webmanifest', './assets/nd-wordmark.png', './icons/icon-512.png'])
    assert.ok(list.includes(f), `${f} cached`);
  for (const f of list) if (f !== './') assert.ok(existsSync(join(out, f)), `${f} exists`);
  assert.ok(!/__BUILD_VERSION__|__ASSET_LIST__/.test(sw));
  assert.ok(!/googletagmanager|google-analytics|https?:\/\/(?!github\.com|fx\.noladrift\.com|www\.w3\.org)/.test(html.replace(/href="https:\/\/(github\.com|fx\.noladrift\.com)[^"]*"/g, '')), 'desktop/web build has no outside requests');
});

test('hub build: carries GTM-NVW5WT8J once, consent first, privacy banner, canonical', () => {
  execFileSync(process.execPath, [join(ROOT, 'scripts/build-web.mjs'), '--hub']);
  const html = readFileSync(join(ROOT, 'dist/hub/index.html'), 'utf8');
  assert.equal((html.match(/googletagmanager\.com\/gtm\.js\?id=/g) || []).length, 1);
  assert.equal((html.match(/ns\.html\?id=GTM-NVW5WT8J/g) || []).length, 1);
  assert.ok(html.indexOf("gtag('consent','default'") < html.indexOf("'dataLayer','GTM-NVW5WT8J'"));
  assert.match(html, /<body>\s*<!--[^>]*-->\s*<noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html\?id=GTM-NVW5WT8J"/);
  assert.match(html, /<script src="\/hub\/consent\.js\?v=2"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/fx\.noladrift\.com\/ring-ritual\/app\/index\.html">/);
});
