// r718a.js — Hat die 8x12-Schrift Latin-1-Umlaute (0xF6 = o-Umlaut)?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const start = 0x15774, h = 12, first = 0x21;
function show(code) {
  const o = start + (code - first) * h;
  console.log('--- Code 0x' + code.toString(16));
  for (let y = 0; y < h; y++) {
    let s = '';
    for (let x = 0; x < 8; x++) {
      const bit = y * 8 + x;
      s += ((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? '#' : '.';
    }
    console.log('  ' + s);
  }
}
for (const c of [0x5c, 0x7b, 0xf6, 0xfc, 0xe4]) show(c);
