// langpairs.js — Die kleinen EU↔FR.024-Cluster = die Sprach-Daten: EU vs FR Dump
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.024'), F = fr.readFile('D_SAVIOR/PROGRAM.024'), J = jp.readFile('D_SAVIOR/PROGRAM.024');

function dh3(st, en, tag) {
  console.log('== ' + tag);
  for (let o = st; o < en; o += 16) {
    let e = '', f = '', j = '';
    for (let k = o; k < o + 16 && k < en; k++) {
      e += E[k].toString(16).padStart(2, '0') + ' ';
      f += F[k].toString(16).padStart(2, '0') + ' ';
      j += J[k].toString(16).padStart(2, '0') + ' ';
    }
    console.log(String(o).padStart(7) + ' EU ' + e);
    console.log('        FR ' + f);
    console.log('        JP ' + j);
  }
}
dh3(271400, 271840, 'Cluster @271423 (390 B) EU/FR/JP');
dh3(279840, 280260, 'Cluster @279858 (144 B)');
dh3(275750, 276100, 'Cluster @275772 (83 B)');
