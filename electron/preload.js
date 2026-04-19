// Preload script for Electron
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('codebrain', {
  platform: process.platform,
  isElectron: true,
  // we can add IPC channels here if we need direct OS access
});
