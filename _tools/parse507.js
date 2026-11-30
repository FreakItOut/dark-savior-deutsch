// parse507.js — Die 507-Diff-Zone @8134: die Struktur EU/FR side-by-side + die Pattern-Suche
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');

function dh2(st, en, tag) {
  console.log('== ' + tag);
  for (let o = st; o < en; o += 16) {
    let e = '', f = '', m = '';
    for (let k = o; k < o + 16 && k < E.length; k++) {
      const d = E[k] !== F[k];
      e += E[k].toString(16).padStart(2, '0') + (d ? '*' : ' ');
      f += F[k].toString(16).padStart(2, '0') + ' ';
    }
    console.log(String(o).padStart(7) + ' EU ' + e);
    console.log('        FR ' + f);
  }
}
// Die Zone-Anfänge: @8134 (der Cluster-Start) + die Struktur davor
dh2(8100, 8360, 'EU/FR @8100 (der Cluster-Start @8134)');
// Die Mitte der Zone
dh2(20000, 20200, 'EU/FR @20000 (Zone-Mitte)');
