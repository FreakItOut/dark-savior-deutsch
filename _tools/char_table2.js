// char_table2.js - Full BE16-char-table aus 0BOOT.BIN (EU und FR),
// mit diff und Essenz: maxGlyphID, skipped IDs, mapping-Laenge.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const START = 0x62830;
const LEN = 1280; // 640 BE16-Entr = Font-IDs bis 0x27F
const end = Math.min(eu.length, fr.length);

console.log('char-table @0x' + START.toString(16));
function readBE16(buf, off, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push((buf[off + i * 2] << 8) | buf[off + i * 2 + 1]);
  return out;
}
const euT = readBE16(eu, START, LEN);
const frT = readBE16(fr, START, LEN);

let diffs = 0, skipped = 0, maxId = 0;
const diffList = [];
for (let i = 0; i < LEN; i++) {
  const a = euT[i], b = frT[i];
  if (a === b) continue;
  diffs++;
  diffList.push({ idx: i, eu: a, fr: b, d: b - a });
}
for (const v of euT) if (v > maxId) maxId = v;
// skipped: IDs in 1..maxId fehlen
const seen = new Set(euT);
for (let k = 0; k <= maxId; k++) if (!seen.has(k)) skipped++;
console.log('Diffs EU vs FR:', diffs, 'von', LEN);
console.log('Max glyph ID (EU):', maxId, '(', maxId.toString(16), ')');
console.log('IDs fehlen (EU):', skipped, 'von', maxId + 1);
console.log('--- Erste 40 Diffs ---');
for (const d of diffList.slice(0, 40)) console.log(`  idx 0x${d.idx.toString(16).padStart(3, '0')} EU=0x${d.eu.toString(16).padStart(4, '0')} FR=0x${d.fr.toString(16).padStart(4, '0')} Δ=${d.d}`);
console.log('--- Beispiele der FR-Neu-IDs (>= 0x0190) ---');
const frNew = [...new Set(frT)].filter(v => v >= 0x0190).sort((a, b) => a - b);
console.log('  ', frNew.map(v => '0x' + v.toString(16).padStart(4, '0')).join(', '));
// Identify linear runs in FR-Table: FR should have a simple 1:1 mapping replaced where needed
// Display the table as a CSV so that we can use them in the patch
const csv = ['idx,eu_glyph,fr_glyph'];
for (let i = 0; i < LEN; i++) csv.push(`${i},${euT[i].toString(16)},${frT[i].toString(16)}`);
fs.writeFileSync(path.join(ROOT, '_work', 'char_table.csv'), csv.join('\n') + '\n');
console.log('CSV gespeichert: _work/char_table.csv');
