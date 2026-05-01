const fs = require('fs');
const path = require('path');

// Lazy-loaded music-metadata
let _mm = null;

function getMusicMetadata() {
  if (!_mm) {
    _mm = require('music-metadata');
  }
  return _mm;
}

/**
 * Parse lyrics from an audio file.
 * Supports ID3v2 USLT, ID3v2 SYLT, and Lyrics3v2 formats.
 *
 * @param {string} filePath - Path to the audio file
 * @returns {Promise<{lyrics: string, synchronized: boolean, format: string|null}>}
 */
async function parseLyrics(filePath) {
  try {
    const metadata = await getMusicMetadata().parseFile(filePath);

    // Try to get lyrics from common.lyrics (unified field in music-metadata)
    if (metadata.common.lyrics && metadata.common.lyrics.length > 0) {
      const lyricsEntry = metadata.common.lyrics[0];

      if (lyricsEntry) {
        // Handle string format (common case for USLT lyrics stored as plain text)
        if (typeof lyricsEntry === 'string') {
          // Check if ANY line starts with timestamp pattern [mm:ss.xx]
          const isSync = /^\[\d{2}:\d{2}\.\d{2}\]/m.test(lyricsEntry);
          return {
            lyrics: lyricsEntry,
            synchronized: isSync,
            format: isSync ? 'id3v2-sylt' : 'id3v2-uslt'
          };
        }
        // Handle object format (some formats return structured objects)
        if (lyricsEntry.timestamp !== undefined || lyricsEntry.time) {
          return {
            lyrics: formatSynchronizedLyrics(lyricsEntry),
            synchronized: true,
            format: 'id3v2-sylt'
          };
        } else {
          return {
            lyrics: lyricsEntry.text || '',
            synchronized: false,
            format: 'id3v2-uslt'
          };
        }
      }
    }

    // Fallback: try to extract raw lyrics from native ID3v2 frames
    const rawLyrics = extractRawLyrics(metadata);
    if (rawLyrics) {
      return rawLyrics;
    }

    // No lyrics found
    return {
      lyrics: '',
      synchronized: false,
      format: null
    };
  } catch (e) {
    console.warn(`Failed to parse lyrics from ${filePath}: ${e.message}`);
    return {
      lyrics: '',
      synchronized: false,
      format: null
    };
  }
}

/**
 * Format synchronized lyrics into a consistent string format.
 * @param {Object} lyricsEntry - Lyrics entry from music-metadata
 * @returns {string} Formatted lyrics with timestamps
 */
function formatSynchronizedLyrics(lyricsEntry) {
  if (!lyricsEntry.lines) {
    return lyricsEntry.text || '';
  }

  // Format: [mm:ss.xx]line
  return lyricsEntry.lines.map(line => {
    if (line.timestamp) {
      const mins = Math.floor(line.timestamp / 60);
      const secs = (line.timestamp % 60).toFixed(2);
      return `[${mins}:${secs.padStart(5, '0')}]${line.text || ''}`;
    }
    return line.text || '';
  }).join('\n');
}

/**
 * Extract raw lyrics from native ID3v2 frames if available.
 * @param {Object} metadata - Parsed metadata from music-metadata
 * @returns {{lyrics: string, synchronized: boolean, format: string}|null}
 */
function extractRawLyrics(metadata) {
  // Check for native USLT frame
  if (metadata.native && metadata.native['ID3v2']) {
    const id3v2Frames = metadata.native['ID3v2'];

    // SYLT (synchronized lyrics)
    const sylt = id3v2Frames.find(f => f.id === 'SYLT');
    if (sylt && sylt.value) {
      const lines = [];
      const timestamps = sylt.value.timestamp || sylt.value.time || [];
      const text = sylt.value.text || [];

      if (Array.isArray(text)) {
        text.forEach((line, i) => {
          if (timestamps && timestamps[i] !== undefined) {
            const ts = timestamps[i];
            const mins = Math.floor(ts / 60);
            const secs = (ts % 60).toFixed(2);
            lines.push(`[${mins}:${secs.padStart(5, '0')}]${line}`);
          } else {
            lines.push(line);
          }
        });
      }

      return {
        lyrics: lines.join('\n'),
        synchronized: true,
        format: 'id3v2-sylt'
      };
    }

    // USLT (unsynchronized lyrics)
    const uslt = id3v2Frames.find(f => f.id === 'USLT');
    if (uslt && uslt.value) {
      const text = typeof uslt.value === 'string' ? uslt.value : (uslt.value.text || '');
      return {
        lyrics: text,
        synchronized: false,
        format: 'id3v2-uslt'
      };
    }
  }

  return null;
}

module.exports = {
  parseLyrics
};
