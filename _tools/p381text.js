// p381text.js — 381 @166751..184616: FR/JP-Textbereich (Slots analysieren)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381'), E = eu.readFile('D_SAVIOR/PROGRAM.381');

const ST = 166751;
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(F, ST, ST + 256, 'FR @166751');
dh(J, ST, ST + 256, 'JP @166751');
// slotgröße: JP Werte wiederholen? Bytepattern nach ersten 64 B im FR — suchen "Text-Starts"
// feature: FR name at the ends
dh(E, ST, ST + 256, 'EU @166751 (Base-Layout)');
dh(F, 184500, 184700, 'FR Ende der Textzone');
