const express = require('express');
const path = require('path');
const { resourcePath, PORT } = require('./config');
const db = require('./db');

const isDev = process.env.NODE_ENV !== 'production';

function nocache(req, res, next) {
  res.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.header('Pragma', 'no-cache');
  res.header('Expires', '0');
  next();
}

function createServer() {
  const app = express();
  if (!isDev) app.set('env', 'production');

  app.use(express.json({ limit: '1mb' }));

  if (isDev) {
    // Dev: no caching at all
    app.use(nocache);
    app.use('/static', express.static(resourcePath('static'), { maxAge: 0, etag: true, lastModified: true }));
    app.use('/renderer', express.static(resourcePath('renderer'), { maxAge: 0, etag: true, lastModified: true }));
  } else {
    // Prod: long-term caching
    app.use('/static', express.static(resourcePath('static'), { maxAge: '7d', etag: true, lastModified: true }));
    app.use('/renderer', express.static(resourcePath('renderer'), { maxAge: '7d', etag: true, lastModified: true }));
  }

  // index.html: no cache in dev
  app.get('/', (req, res) => {
    if (isDev) res.header('Cache-Control', 'no-store');
    res.sendFile(path.join(resourcePath('renderer'), 'index.html'));
  });

  app.use('/', require('./routes/library'));
  app.use('/', require('./routes/playback'));
  app.use('/', require('./routes/scanner'));
  app.use('/', require('./routes/playlists'));
  app.use('/', require('./routes/history'));

  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`Express server running on http://localhost:${PORT}`);
      resolve(server);
    });
  });
}

module.exports = { createServer };
