// ascii_hunt_fr.js — ASCII-Suche auf der FR-Disc (Story+System), roh ueber das ganze Track-Image.
// CLI: node _tools/ascii_hunt_fr.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const bin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const fileRanges = isoFiles.filter(f => f.extent !== undefined);
fileRanges.sort((a, b) => a.extent - b.extent);
function fileAt(rawOff) {
  const lba = Math.floor((rawOff - 16) / 2352);
  let best = null;
  for (const f of fileRanges) if (f.extent <= lba) best = f; else break;
  if (!best) return '[pre-ISO]';
  const sizeSectors = Math.ceil((best.size || 0) / 2048);
  if (lba <= best.extent + sizeSectors) return `${best.file}@+${(lba - best.extent) * 2048 + ((rawOff - 16) % 2352)}`;
  return `[Gap nach ${best.file}]`;
}
// FR-Story-Wortschatz
const terms = ['vous', "l'ob", 'ecran', 'quitter', 'C\'est', 'c\'est', 'pas de', 'mais je', 'Attention', 'Hors de', ' termine', '_comment', 'obstacle', 'myst', 'Croix', 'niveau', 'Bouton'];
const rawAscii = bin.toString('latin1');
console.log('FR-Disc:', bin.length, 'Bytes');
for (const t of terms) {
  let idx = 0, count = 0; const spots = [];
  while ((idx = rawAscii.indexOf(t, idx)) !== -1 && count < 400) {
    spots.push(fileAt(idx));
    idx += t.length; count++;
  }
  // nur Treffer innerhalb von D_SAVIOR-Dateien zaehlen
  const ds = spots.filter(s => s.startsWith('D_SAVIOR') || s.includes('0BOOT'));
  console.log(`"${t}": ${count}${count ? '  → ' + ds.slice(0, 5).join(' | ') : ''}`);
}
