// The only bridge between the page and the desktop: open a file, save a loop, save the usb settings file, menu events.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ndDesktop', {
  platform: process.platform === 'darwin' ? 'macos' : process.platform === 'win32' ? 'windows' : process.platform,
  openAudio: () => ipcRenderer.invoke('open-audio'),
  saveAudio: (name, bytes) => ipcRenderer.invoke('save-audio', String(name), bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)),
  saveJson: (name, text) => ipcRenderer.invoke('save-json', String(name), String(text)),
  onOpenFile: (cb) => ipcRenderer.on('open-file', (_e, f) => cb(f)),
  onMenu: (cb) => ipcRenderer.on('menu', (_e, a) => cb(String(a))),
});
