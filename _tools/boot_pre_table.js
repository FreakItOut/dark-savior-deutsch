// boot_pre_table.js - Dump 0BOOT.BIN EU-bytes 409000..410220 (die Region, die FR
// gelЖscht hat) und FR-bytes Vergleich; Auftreten von 0-regionen / Tabellenhoftate.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const FROM = 409000, TO = 410240;
console.log(`## 0BOOT.Bin @${FROM}..${TO} — EU Region FR-null`);
const row = 16;
for (let k = FROM; k < TO; k += row) {
  const A = Array.from(eu.slice(k, Math.min(k + row, TO))).map(v => v.toString(16).padStart(2, '0')).join(' ');
  const B = Array.from(fr.slice(k, Math.min(k + row, TO))).map(v => v.toString(16).padStart(2, '0')).join(' ');
  const diff = A !== B;
  const tag = diff ? '==' : '  ';
  // LE16 lesung (direkt) nur für EU um die Struktur zu sehen
  let LE16 = '';
  for (let i = k; i + 1 < Math.min(k + row, TO); i += 2) {
    LE16 += (eu[i] | (eu[i + 1] << 8)).toString(16).padStart(4, '0') + ' ';
  }
  console.log(`${tag} ${k.toString(10).padStart(7)}: EU ${A}`);
  if (diff) console.log(`  ${' '.repeat(8)}    FR ${B}`);
}
