// glyph_entry_table.js - Entschluesselt die Entry-Struktur in 0BOOT.Bin 
// Region 409200..415600 und zeigt die Eintraege tabellarisch.
// Entries-Format: [00] [N] [00] [03 06 07] [X] [Y]  (8 bytes total) -- basierend auf Fund.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const START = 409200;    // start of Entry region (boot_diff zeroed region, pre-table)
const END = 415600;      // after table

console.log(`Entry-Struktur-Scan @${START}..${END}`);
// Finde alle [00] [N] [00] [03 06 07] Pattern: 4-B reference "00 XX 00 03 06 07"
const HDR = [0x00, 0x03, 0x06, 0x07];
const Hl1 = 0x00, Hl2 = 0x00;
const rows = [];
let i = START;
while (i < END - 8) {
  // suche sequence: 00, n, 00, 03, 06, 07  (startet mit n in first byte)
  if (eu[i] === 0x00 && eu[i + 1] !== 0x00 && eu[i + 2] === 0x00 &&
      eu[i + 3] === 0x03 && eu[i + 4] === 0x06 && eu[i + 5] === 0x07) {
    // yes, Entry at i (8 bytes total: i..i+7)
    const n = eu[i + 1];
    const x = eu[i + 6];
    const y = eu[i + 7];
    const frMatch = fr[i] === 0 && fr[i + 1] === n && fr[i + 2] === 0 &&
                    fr[i + 3] === 0x03 && fr[i + 4] === 0x06 && fr[i + 5] === 0x07;
    rows.push({ i, n, x, y, addr: i, frSame: frMatch });
    i += 8; // next entry
  } else {
    i++;
  }
}
console.log('Entries gefunden:', rows.length);
console.log('i  |  n  |  x  |  y |  FR same');
for (const r of rows.slice(0, 40)) {
  console.log(`@${r.i} | 0x${r.n.toString(16).padStart(2, '0')} | 0x${r.x.toString(16).padStart(2, '0')} | 0x${r.y.toString(16).padStart(2, '0')} | ${r.frSame}`);
}
// Letzter Schritt: Identifiziere Pattern hinter die Eintraege + FR-Zero-Region
console.log(`\nFR-null Region Test @${rows.length ? rows[0].i : '?'}..: FR hat in der Range (409200..415600) viele 0x00.`);
const frZero = [];
for (let k = START; k < END; k += 16) {
  const frRow = Array.from(fr.slice(k, Math.min(k + 16, END)));
  if (frRow.every(v => v === 0x00)) frZero.push(k);
}
console.log('FR fully-zero-Bloecke (16 B aligniert) im Region:', frZero.length, '   erste:', frZero.slice(0, 4).join(','), '(letzte:', frZero.slice(-2).join(','), ')');
fs.writeFileSync(path.join(ROOT, '_work', 'glyph_entries.json'), JSON.stringify(rows, null, 2));
console.log('CSV / JSON gespeichert: _work/glyph_entries.json');
