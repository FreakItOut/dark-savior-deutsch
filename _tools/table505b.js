// table505b.js — die ganze Tabelle @33036 als Index→EU/FR-Spalte
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.505'), F = fr.readFile('D_SAVIOR/PROGRAM.505');

// Finde das Tabellenende: wo endet die Struktur? scanne bis 36500
const st = 33036;
// Rendere in Zeilen: idx-Bereich, EU hex, FR hex
for (let base = 0; base < 3000; base += 30) {
  const cells = [];
  let anyDiff = false;
  for (let k = 0; k < 30; k++) {
    const o = st + (base + k) * 2;
    if (o + 1 >= A.length) break;
    const av = (A[o] << 8) | A[o + 1], fv = (F[o] << 8) | F[o + 1];
    if (av !== fv) anyDiff = true;
    const a = av.toString(16).padStart(3, '0').slice(0, 3);
    const d = av === fv ? ' ' : '*';
    cells.push(a + d);
  }
  console.log(String(base).padStart(4, ' ') + ': ' + cells.join(''));
}
