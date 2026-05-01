const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { createServer } = require('../server/index');
const db = require('../server/db');
const { createDefaultCover } = require('../server/services/scanner');

let mainWindow = null;
let server = null;

async function startApp() {
  // Parallel initialization for faster startup
  const [_, __, serverResult] = await Promise.all([
    db.initDatabase(),
    createDefaultCover(),
    createServer()
  ]);
  server = serverResult;

  mainWindow = new BrowserWindow({
    width: 400,
    height: 720,
    minWidth: 380,
    minHeight: 520,
    frame: false,
    transparent: true,
    title: 'GBA 音乐播放器',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.loadURL('http://localhost:18080');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('dialog:openFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: '选择音乐文件夹',
  });

  if (result.canceled || !result.filePaths.length) {
    return { canceled: true };
  }
  return { canceled: false, folderPath: result.filePaths[0] };
});

ipcMain.handle('app:close', async () => {
  mainWindow.close();
});

app.whenReady().then(startApp);

app.on('window-all-closed', () => {
  db.closeDatabase();
  if (server) server.close();
  app.quit();
});

app.on('before-quit', () => {
  db.closeDatabase();
  if (server) server.close();
});
