// Nola Drift Ring Ritual · desktop app (macOS and Windows).
// Serves the same browser edition from inside the app (app://ringritual/), with native file dialogs.
// Nothing here talks to the network.
const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, net, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');

const WEB_ROOT = path.join(__dirname, '..', 'dist', 'web');
const MAX_OPEN_BYTES = 1024 * 1024 * 1024; // 1 GB
const AUDIO_EXT = ['wav', 'wave', 'aif', 'aiff', 'aifc', 'mp3', 'flac', 'ogg', 'm4a'];
let win = null;
const pendingOpen = [];

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

if (!app.requestSingleInstanceLock()) app.quit();

// ---------- settings (just the last folder you saved to) ----------
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
async function readSettings() { try { return JSON.parse(await fs.readFile(settingsFile(), 'utf8')); } catch { return {}; } }
async function writeSettings(s) { try { await fs.writeFile(settingsFile(), JSON.stringify(s, null, 2)); } catch { /* not fatal */ } }

async function readAudio(file) {
  const st = await fs.stat(file);
  if (!st.isFile()) throw new Error('not a file');
  if (st.size > MAX_OPEN_BYTES) throw new Error('file is larger than 1 GB');
  const bytes = await fs.readFile(file);
  return { name: path.basename(file), bytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) };
}

function sendOpen(file) {
  if (!file || !AUDIO_EXT.includes(path.extname(file).slice(1).toLowerCase())) return;
  if (!win || win.webContents.isLoading()) { pendingOpen.push(file); return; }
  readAudio(file).then((f) => win.webContents.send('open-file', f)).catch((e) => dialog.showErrorBox('Could not open file', e.message));
}

// ---------- smoke test (CI and release checks only) ----------
// ND_RITUAL_SMOKE=/path/in.wav ND_RITUAL_SMOKE_OUT=/path/out.wav runs the real app: it opens the file the way
// "Open With" does, saves through the real save handler, checks the saved file, prints one JSON line and exits.
async function smoke() {
  const input = process.env.ND_RITUAL_SMOKE, output = process.env.ND_RITUAL_SMOKE_OUT;
  const result = { ok: false, steps: [] };
  const step = (s) => result.steps.push(s);
  const js = (code) => win.webContents.executeJavaScript(code, true);
  const until = async (code, ms = 60000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (await js(code)) return true; await new Promise((r) => setTimeout(r, 200)); }
    throw new Error(`timed out waiting for: ${code}`);
  };
  try {
    await until("document.readyState === 'complete' && !!window.ndDesktop");
    step(`loaded ${win.webContents.getURL()}`);
    sendOpen(input);
    await until("document.querySelector('#v-tempo').textContent !== ''");
    result.ui = await js("(() => { const v = (s) => document.querySelector(s).textContent.trim(); return { tempo: v('#v-tempo'), loop: v('#v-loop'), bars: v('#v-bars'), meter: v('#v-meter'), led: v('#offline-text') }; })()");
    step('file opened and analysed');
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: output });
    await js("document.querySelector('#save-btn').click(); true");
    await until("/saved/.test(document.querySelector('#message').textContent)");
    const bytes = await fs.readFile(output);
    const tag = (s) => bytes.indexOf(Buffer.from(s)) > -1;
    if (bytes.toString('latin1', 0, 4) !== 'RIFF' || !tag('smpl') || !tag('acid')) throw new Error('saved file is not a loop wav');
    if (bytes.readUInt32LE(24) !== 48000) throw new Error('saved file is not 48 kHz');
    step(`saved ${bytes.length} bytes to ${output}`);
    // stage 2: open the usb configurator, check its live file, save it through the real handler
    const jsonOut = path.join(path.dirname(output), 'playback.json');
    await win.loadURL('app://ringritual/usb/index.html');
    await until("document.readyState === 'complete' && !!window.ndUsbConfig");
    await js("document.querySelector('#shuffle').click(); document.querySelector('[data-mode=normal]').click(); true");
    let offered = '';
    dialog.showSaveDialog = async (_w, o) => { offered = path.basename(String(o && o.defaultPath)); return { canceled: false, filePath: jsonOut }; };
    await js("document.querySelector('#save-btn').click(); true");
    await until("/saved /.test(document.querySelector('#message').textContent)");
    if (offered !== 'playback.json') throw new Error(`usb settings file was offered as ${offered}, not playback.json`);
    const saved = JSON.parse(await fs.readFile(jsonOut, 'utf8'));
    const want = { autoplay: true, shuffle: true, playmode: 'normal', volume: 90 };
    if (JSON.stringify(saved) !== JSON.stringify(want)) throw new Error(`usb settings file was ${JSON.stringify(saved)}`);
    step(`stage 2 saved ${jsonOut}`);
    result.ok = true;
  } catch (e) { result.error = e.message; }
  process.stdout.write(`ND_SMOKE ${JSON.stringify(result)}\n`);
  if (process.env.ND_RITUAL_SMOKE_REPORT) await fs.writeFile(process.env.ND_RITUAL_SMOKE_REPORT, JSON.stringify(result, null, 2)).catch(() => {});
  app.exit(result.ok ? 0 : 1);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 880, minWidth: 380, minHeight: 600, backgroundColor: '#0d0c0e', show: false,
    title: 'Nola Drift Ring Ritual',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-finish-load', () => { while (pendingOpen.length) sendOpen(pendingOpen.shift()); });
  // links open in the system browser; the app itself never navigates away
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://ringritual/')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.webContents.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  win.loadURL('app://ringritual/index.html');
  win.on('closed', () => { win = null; });
}

function buildMenu() {
  const send = (a) => () => win && win.webContents.send('menu', a);
  const mac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [
      { label: 'Open (track in stage 1, settings file in stage 2)…', accelerator: 'CmdOrCtrl+O', click: send('open') },
      { label: 'Save (loop in stage 1, settings file in stage 2)…', accelerator: 'CmdOrCtrl+S', click: send('save') },
      { type: 'separator' },
      mac ? { role: 'close' } : { role: 'quit' },
    ] },
    { role: 'editMenu' },
    { label: 'Go', submenu: [
      { label: 'Stage 1 · Prepare Your Audio', accelerator: 'CmdOrCtrl+1', click: () => win && win.loadURL('app://ringritual/index.html') },
      { label: 'Stage 2 · Configure Your USB', accelerator: 'CmdOrCtrl+2', click: () => win && win.loadURL('app://ringritual/usb/index.html') },
    ] },
    { label: 'View', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
    { role: 'help', submenu: [
      { label: 'How it works', click: send('help') },
      { label: 'Nola Drift FX Hub', click: () => shell.openExternal('https://fx.noladrift.com/ring-ritual.html') },
      { label: 'Source code', click: () => shell.openExternal('https://github.com/SammiBabe666/nola-drift-ring-ritual') },
    ] },
  ]));
}

ipcMain.handle('open-audio', async () => {
  const s = await readSettings();
  const r = await dialog.showOpenDialog(win, {
    title: 'Load track', defaultPath: s.lastOpenDir || app.getPath('music'), properties: ['openFile'],
    filters: [{ name: 'Audio', extensions: AUDIO_EXT }, { name: 'All files', extensions: ['*'] }],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  await writeSettings({ ...s, lastOpenDir: path.dirname(r.filePaths[0]) });
  return readAudio(r.filePaths[0]);
});

ipcMain.handle('save-audio', async (_e, name, bytes) => {
  if (typeof name !== 'string' || !(bytes instanceof Uint8Array) || bytes.byteLength < 44) throw new Error('nothing to save');
  const safe = path.basename(name).replace(/[\\/:*?"<>|]+/g, '_');
  const s = await readSettings();
  const r = await dialog.showSaveDialog(win, {
    title: 'Save to USB Drive', buttonLabel: 'Save',
    defaultPath: path.join(s.lastSaveDir || app.getPath('documents'), safe),
    filters: [{ name: 'WAV audio', extensions: ['wav'] }],
  });
  if (r.canceled || !r.filePath) return null;
  const target = r.filePath.toLowerCase().endsWith('.wav') ? r.filePath : `${r.filePath}.wav`;
  await fs.writeFile(target, bytes);
  await writeSettings({ ...s, lastSaveDir: path.dirname(target) });
  return target;
});

// Stage 2: the usb drive's playback settings file. Only valid JSON holding the four documented settings is written.
const USB_KEYS = ['autoplay', 'shuffle', 'playmode', 'volume'];
ipcMain.handle('save-json', async (_e, name, text) => {
  if (typeof name !== 'string' || typeof text !== 'string' || text.length > 4096) throw new Error('nothing to save');
  let data; try { data = JSON.parse(text); } catch { throw new Error('not valid json'); }
  if (!data || Array.isArray(data) || typeof data !== 'object' || Object.keys(data).join() !== USB_KEYS.join()) throw new Error('not a usb settings file');
  const safe = path.basename(name).replace(/[\\/:*?"<>|]+/g, '_');
  const s = await readSettings();
  const r = await dialog.showSaveDialog(win, {
    title: 'Save USB settings file', buttonLabel: 'Save',
    defaultPath: path.join(s.lastJsonDir || s.lastSaveDir || app.getPath('documents'), safe),
    filters: [{ name: 'JSON settings', extensions: ['json'] }],
  });
  if (r.canceled || !r.filePath) return null;
  const target = r.filePath.toLowerCase().endsWith('.json') ? r.filePath : `${r.filePath}.json`;
  await fs.writeFile(target, text, 'utf8');
  await writeSettings({ ...s, lastJsonDir: path.dirname(target) });
  return target;
});

app.on('open-file', (e, file) => { e.preventDefault(); sendOpen(file); }); // macOS: dropped on the dock / "open with"
app.on('second-instance', (_e, argv) => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  sendOpen(argv.slice(1).find((a) => AUDIO_EXT.includes(path.extname(a).slice(1).toLowerCase())));
});

app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    const url = new URL(req.url);
    if (url.host !== 'ringritual') return new Response('not found', { status: 404 });
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(WEB_ROOT, rel));
    if (!file.startsWith(WEB_ROOT + path.sep)) return new Response('forbidden', { status: 403 });
    try { return await net.fetch(pathToFileURL(file).toString()); }
    catch { return new Response('not found', { status: 404 }); }
  });
  buildMenu();
  createWindow();
  if (process.env.ND_RITUAL_SMOKE) { win.webContents.once('did-finish-load', smoke); return; }
  if (process.platform !== 'darwin') sendOpen(process.argv.slice(1).find((a) => AUDIO_EXT.includes(path.extname(a).slice(1).toLowerCase())));
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
