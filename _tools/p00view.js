// p00view.js — Page-00-Bank @74240: die Tile-Indices der Buchstaben-Kandidaten rendern
// 'A'=95 'B'=96 'C'=97 'D'=98 'E'=99 'F'=100 'G'=101 'H'=102 'I'=103 'J'=104 'K'=105 'L'=105? 'M'=106 'N'=107
// 'O'=108? 'P'=109 'S'=95? 'U'=112 'T'=96? + Umlaut-Slots: Ä=1 Ö=19 Ü=25 ß=28 ä=32 ö=49 ü=55
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B = eu.readFile('D_SAVIOR/PROGRAM.506');
const BASE = 74240;
function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function renderTile(tIdx, tag) {
  const off = BASE + tIdx * 32;
  let out = tag + ' t' + tIdx + ' @' + off + '\n';
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let x = 0; x < 4; x++) {
      const v = B[off + y * 4 + x];
      s += nib(v >> 4) + nib(v & 15);
    }
    out += '  ' + s + '\n';
  }
  return out;
}
const checks = [
  ['A?', 95], ['B?', 96], ['C?', 97], ['D?', 98], ['E?', 99], ['F?', 100], ['G?', 101], ['H?', 102],
  ['I?', 103], ['J?', 104], ['K?', 105], ['M?', 106], ['N?', 107], ['P?', 109], ['U?', 112],
  ['Ä-slot', 1], ['Ö-slot', 19], ['Ü-slot', 25], ['ß-slot', 28], ['ä-slot', 32], ['ö-slot', 49], ['ü-slot', 55],
];
for (const [tag, t] of checks) console.log(renderTile(t, tag));
