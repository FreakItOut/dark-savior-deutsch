// frdiff_all.js — komplette EU↔FR-Datei-Inventur: Size-Delta + diffB + erste Diffs, alle Dateien (ohne CDDA)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const euRoot = eu.readDir(20);
const dEntry = euRoot.find(e => e.name.toUpperCase() === 'D_SAVIOR');
const dsFiles = eu.readDir(dEntry.extent).filter(e => !e.dir);

const rows = [];
for (const e of dsFiles) {
  let A, B;
  try { A = eu.readFile('D_SAVIOR/' + e.name); B = fr.readFile('D_SAVIOR/' + e.name); } catch (err) { continue; }
  const dLen = B.length - A.length;
  const n = Math.min(A.length, B.length);
  let diffB = 0, first = -1, last = 0;
  for (let i = 0; i < n; i++) if (A[i] !== B[i]) { diffB++; if (first < 0) first = i; last = i; }
  if (diffB || dLen) {
    const span = first < 0 ? '-' : (last - first);
    rows.push([e.name, e.size, dLen, diffB, first, last, span]);
  }
}
rows.sort((x, y) => (y[3] + Math.abs(y[2])) - (x[3] + Math.abs(x[2])));
console.log('FR-geänderte Dateien (' + rows.length + '):');
console.log('Name            size    dLen   diffB  first    last    span');
for (const r of rows) {
  console.log(r[0].padEnd(16) + String(r[1]).padStart(7) + String(r[2]).padStart(8) + String(r[3]).padStart(8) +
    (r[4] >= 0 ? String(r[4]).padStart(8) : '       -') + String(r[5]).padStart(8) + String(r[6]).padStart(8));
}
// 0BOOT auch prüfen (Root)
{
  const A = eu.readFile('0BOOT.BIN'), B = fr.readFile('0BOOT.BIN');
  let diffB = 0, first = -1, last = 0;
  for (let i = 0; i < Math.min(A.length, B.length); i++) if (A[i] !== B[i]) { diffB++; if (first < 0) first = i; last = i; }
  console.log('0BOOT.BIN diffB=' + diffB + ' first=' + first + ' last=' + last);
}
