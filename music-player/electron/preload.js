const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gbaAPI', {
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  closeApp: () => ipcRenderer.invoke('app:close'),
});
