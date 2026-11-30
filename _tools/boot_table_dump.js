// boot_table_dump.js - Dump der Glyph-ID-Tabelle aus 0BOOT.Bin @410213..415556 (EU und FR)
// in BE16-Formular. Zeigt die Sequenzen und die Differenzen.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const START = 410213;   // *decimal* (aus boot_diff.js-Ausgabe)
const END = 415525;     // *decimal*
const N = Math.floor((END - START) / 2);

const csv = ['addr,eu_word,fr_word,eu_hex,fr_hex,diff'];
 let cnt = 0;
for (let i = 0; i < N; i++) {
  const addr = START + i * 2;
  const euW = (eu[addr] << 8) | eu[addr + 1];
  const frW = (fr[addr] << 8) | fr[addr + 1];
  const diff = frW - euW;
  csv.push(`${addr.toString(10)},${euW},${frW},${euW.toString(16).padStart(4, '0')},${frW.toString(16).padStart(4, '0')},${diff}`);
  if (diff !== 0) cnt++;
}
console.log(`Table @${START}..${END} (${N} Eintraege, ${cnt} mit Diff)`);
// Print some chunks:
for (let chunk = 0; chunk < 6; chunk++) {
  const from = chunk * 24 + START;
  const to = Math.min(from + 24, END);
  console.log(`## ${from.toString(16)} .. ${to.toString(16)}`);
  for (let addr = from; addr < to; addr += 2) {
    const euW = (eu[addr] << 8) | eu[addr + 1];
    const frW = (fr[addr] << 8) | fr[addr + 1];
    const d = frW - euW;
    const mark = d !== 0 ? ' DIFF ' : ' '; // small
    console.log(`  ${addr.toString(16).padStart(7, '0')}: EU=0x${euW.toString(16).padStart(4, '0')} FR=0x${frW.toString(16).padStart(4, '0')}${mark} tendenz=${d}`);
  }
}
fs.writeFileSync(path.join(ROOT, '_work', 'boot_glyph_table.csv'), csv.join('\n') + '\n');
console.log('CSV gespeichert: _work/boot_glyph_table.csv');
