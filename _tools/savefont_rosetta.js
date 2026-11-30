// savefont_rosetta.js — Codepoint→Cell→Tile-Kette prüfen vs 506-Bank @139776
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const T_OFF = 410212, T_LEN = 2656;
const A0 = eu.readFile('0BOOT.BIN');
const tab = new Array(T_LEN);
for (let i = 0; i < T_LEN; i++) tab[i] = (A0[T_OFF + i * 2] << 8) | A0[T_OFF + i * 2 + 1];

// Codepoints 0x20 (space) .. 0x7F- und Umlaute
const cps = [];
for (let cp = 0x20; cp <= 0x7f; cp++) cps.push(cp);
for (const cp of [0xe4, 0xf6, 0xfc, 0xdf, 0xc4, 0xd6, 0xdc]) cps.push(cp);
const BANK = 139776;
function tileAt(bankOff, tileIdx) { return TILE(bankOff + tileIdx * 32, 32); }
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');
function TILE(off, n) { let s = ''; for (let k = 0; k < n; k++) s += B6[off + k].toString(16).padStart(2, '0'); return s; }
function art(off, n) {
  const ch = ' .:#+ABCD';
  let line = '';
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let x = 0; x < 4; x++) { const v = B6[off + y * 4 + x]; s += nib(v >> 4) + nib(v & 15); }
    return s;
  }
  function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
  return line;
}
console.log('CP  cell(BE)  page/lo  lo/2  tileFraglo/aten  (rendering bei lo/2 als tile-idx):');
for (const cp of cps) {
  const cell = tab[cp];
  if (!cell || cell === 0) { console.log(cp.toString(16) + ' -> (0) ungefl d'); continue; }
  const page = cell >> 8, lo = cell & 0xff;
  const tIdx = Math.floor(lo / 2) + page * 128;
  const tOff = BANK + tIdx * 32;
  // kleine Ye 8x8 ASCII mit Farbe
  let art8 = '';
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let x = 0; x < 4; x++) {
      const v = B6[tOff + y * 4 + x];
      s += (v >> 4 === 0 ? ' ' : (v >> 4) <= 4 ? '#' : (v >> 4) <= 8 ? '+' : '.') +
           ((v & 15) === 0 ? ' ' : (v & 15) <= 4 ? '#' : (v & 15) <= 8 ? '+' : '.');
    }
    art8 += '\n    ' + s;
  }
  console.log('cp=' + cp.toString(16).padStart(2, '0') + ' cell=' + cell.toString(16).padStart(4, '0') + ' p=' + page + ' lo=' + lo + ' tIdx=' + tIdx + ' tOff=' + tOff + art8);
}
