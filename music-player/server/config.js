const path = require('path');
const fs = require('fs');
const { app } = require('electron');

const SUPPORTED_EXTENSIONS = new Set(['.mp3', '.flac', '.wav']);
const HISTORY_LIMIT = 500;
const PORT = 18080;

function isPackaged() {
  return app && app.isPackaged;
}

function resourcePath(...segments) {
  if (isPackaged()) {
    return path.join(process.resourcesPath, 'app.asar.unpacked', ...segments);
  }
  return path.join(__dirname, '..', ...segments);
}

function writablePath(...segments) {
  let baseDir;
  if (isPackaged()) {
    baseDir = path.join(app.getPath('userData'), 'GBAPlayer');
  } else {
    baseDir = path.join(__dirname, '..', 'data');
  }
  const fullPath = path.join(baseDir, ...segments);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  return fullPath;
}

module.exports = {
  SUPPORTED_EXTENSIONS,
  HISTORY_LIMIT,
  PORT,
  isPackaged,
  resourcePath,
  writablePath,
};
