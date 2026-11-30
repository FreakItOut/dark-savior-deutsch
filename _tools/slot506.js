// slot506.js — Slot-Struktur der 506-Save-Text-Tabelle EU vs FR
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.506'), F = fr.readFile('D_SAVIOR/PROGRAM.506');

// Region 150700..152700: BE16-Strings "wide" auflisten: [Control] "Text" 0000 mit GAPs
function wideStrings(b, st, en, tag) {
  console.log('== ' + tag + ' ==');
  let start = null, acc = '', lead = '';
  for (let o = st; o < en && o + 1 < b.length; o += 2) {
    const v = (b[o] << 8) | b[o + 1];
    const isChar = v >= 0x20 && v < 0x7f;
    if (start === null && v === 0x0000) continue;
    if (start === null) {
      if (!isChar) { lead += v.toString(16) + ' '; continue; }
      start = o; acc = '';
    }
    if (isChar) acc += String.fromCharCode(v);
    else {
      if (acc) console.log('  @' + start + ' lead[' + lead + '] "' + acc + '" end ' + v.toString(16));
      start = null; lead = ''; acc = '';
    }
  }
}
console.log('EU len', A.length, 'FR len', F.length);
wideStrings(A, 150600, 152700, 'EU');
wideStrings(F, 150600, 152700, 'FR');
