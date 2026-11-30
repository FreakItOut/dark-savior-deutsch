// frfont056.js — FR.056 Font-Bank @237408..253024 vs JP: 16px-Tile-Rendering-Test
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.056'), J = jp.readFile('D_SAVIOR/PROGRAM.056');

const ST0 = 237408, LEN = 15616;
console.log('==== FR bytes ' + ST0 + ' (erste 384):');
let s = '';
for (let o = ST0; o < ST0 + 384; o++) s += F[o].toString(16).padStart(2, '0') + ' ';
console.log(s);

// Als 8x8-Tiles (32 B) rendern: ink-Verteilung
// 4bpp: Fläche 8x8 mit 2 Nibbles/Byte, bg=0/ff?
// Ink definiert: Werte!=0 und !=15 -> 'Ink' (dunkle Pixelfarben)
function inkOf(w, off, L) { let n = 0; for (let k = 0; k < L; k++) { const v = w[off + k]; if (v !== 0 && v !== 0xff) n++; } return n; }
console.log('\nInk pro 32B-Tile @237408..238384 (Tom-Zeile):');
let rows = [];
for (let t = 0; t < (ST0 + 1024 - ST0) / 32; t++) {
  const off = ST0 + t * 32;
  rows.push(inkOf(F, off, 32));
}
console.log(F.slice(ST0, ST0 + 1024).filter(v => v === 0).length + ' Nullen in den ersten 1024 B (FR)');
console.log(J.slice(ST0, ST0 + 1024).filter(v => v === 0).length + ' Nullen in den ersten 1024 B (JP)');
// kompletter Durchlauf: FR Stachel im Bereich — wie viele Nullen / ff?
function stat(b, st, len, tag) {
  let z = 0, f = 0, dfd = 0;
  for (let k = 0; k < len; k++) { const v = b[st + k]; if (v === 0) z++; else if (v === 0xff) f++; else if (v >= 0xd0) dfd++; }
  console.log(tag + ' Nullen=' + z + ' ff=' + f + ' (>=d0)=' + dfd + ' von ' + len);
}
stat(F, ST0, LEN, 'FR');
stat(J, ST0, LEN, 'JP');
