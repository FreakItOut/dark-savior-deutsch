// ascii_hunt.js — Direkte ASCII-Suche im RAW-Disc-Image (ohne ISO-Layer),
// mit Zuordnung: roher Offset -> ISO-Datei (via Extents). Prueft ob Story-Text ASCII ist.
// CLI: node _tools/ascii_hunt.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const bin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
// File-Grenzen in Roh-Offsets: LBA0 beginnt bei 0; gewerblicher Bereich ab Sektor 150+? autoritaet: extent wird sektorgenauss verwendet
// payload-Offset eines LBA: (lba)*2352+16 -> extent lba direkt benutzen
const fileRanges = isoFiles.map(f => {
  // extent von iso_files_de.json (die Datei enthielt file/extent)
  return f;
}).filter(f => f.extent !== undefined);
fileRanges.sort((a, b) => a.extent - b.extent);

function fileAt(rawOff) {
  // rawOff -> lba
  const lba = Math.floor((rawOff - 16) / 2352);
  let best = null;
  for (const f of fileRanges) if (f.extent <= lba) best = f; else break;
  if (!best) return '[pre-ISO]';
  const sizeSectors = Math.ceil((best.size || 0) / 2048);
  if (lba <= best.extent + sizeSectors) return `${best.file}@+${(lba - best.extent) * 2048 + ((rawOff - 16) % 2352)}`;
  return `[Lüke: nach ${best.file}]`;
}

// Suchbatterie: Story-Wörter aus den Screenshots + generische Vokabeln
const terms = [
  'What was that just now', 'just now', 'Gillian', 'Hayate', 'dark savior',
  ' the ', 'nd which', 'You ', '!!', 'are you', 'agoth', 'Agoth',
];
const rawAscii = bin.toString('latin1');
console.log('Disc-Größe:', bin.length, 'Bytes');
for (const t of terms) {
  let idx = 0, count = 0; const spots = [];
  while ((idx = rawAscii.indexOf(t, idx)) !== -1 && count < 200) {
    spots.push(fileAt(idx));
    idx += t.length; count++;
  }
  console.log(`"${t}": ${count > 0 ? count + ' Treffer' : 'KEINE'}${count ? '  → ' + spots.slice(0, 6).join(' | ') : ''}`);
}
