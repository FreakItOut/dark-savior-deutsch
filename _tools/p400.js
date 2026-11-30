// p400.js — PROGRAM.400 Struktur: Head, EU/FR-Regionen um 52145
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.400'), F = fr.readFile('D_SAVIOR/PROGRAM.400');

function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
console.log('EU len ' + A.length + ', FR len ' + F.length);
dh(F, 0, 96, 'FR Head');
// EU přijde gleicher Head? diff-Start 52145: Head EU==FR?
dh(A, 0, 96, 'EU Head');
//Wo genau endet die Gleichheit? alle Diffs listen (bündig)
const R = []; let i = 0;
while (i < A.length) {
  if (i < F.length && A[i] !== F[i]) { const st = i; while (i < A.length && i < F.length && A[i] !== F[i]) i++; R.push([st, i - st]); }
  else i++;
}
console.log('diff runs (erste 12):');
for (const [st, ln] of R.slice(0, 12)) console.log('  @' + st + '+' + ln);
// Kontext @52000..52320 beider
dh(A, 52100, 52220, 'EU @52100');
dh(F, 52100, 52220, 'FR @52100');
