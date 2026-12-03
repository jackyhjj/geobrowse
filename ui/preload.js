const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('geo', {
  nav: (cmd, arg) => ipcRenderer.send('nav', cmd, arg),
  onState: (fn) => ipcRenderer.on('state', (_e, s) => fn(s)),
});
