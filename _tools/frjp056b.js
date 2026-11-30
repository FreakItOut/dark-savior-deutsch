// frjp056b.js — der 34-B-Edit @277914 in 056 (FR vs JP) mit Kontext
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.056'), J = jp.readFile('D_SAVIOR/PROGRAM.056'), E = eu.readFile('D_SAVIOR/PROGRAM.056');

function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(J, 277880, 278080, 'JP');
dh(F, 277880, 278080, 'FR');
dh(E, 277880, 278080, 'EU');
