// eutext.js — EU.381 Textzone @167158.. dumpen + Record-Treppen finden
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381');

function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
// Grenzen der EU-Textzone: EU↔JP-Diffs lauten alles im Bereich
dh(E, 166700, 167100, 'EU @166700 (Grenze zu JP-Shared)');
dh(E, 167158, 167500, 'EU @167158 (Textzone-Start)');
dh(J, 166700, 167100, 'JP @166700');
dh(E, 169000, 169400, 'EU @169000 (Mitte Textzone)');
dh(E, 185000, 185500, 'EU @185000 (Textzone-Ende)');
dh(E, 0, 64, 'EU Kopf');
dh(J, 0, 64, 'JP Kopf');
