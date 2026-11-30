// r315a.js — Glyphen aus den PROGRAM.004-Fonts als ASCII-Kunst anzeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const fonts = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
function show(f, code) {
  const gb = Math.ceil(f.w * f.h / 8);
  const o = f.start + (code - f.first) * gb;
  console.log('\n' + f.name + '  code 0x' + code.toString(16) + '  (' + String.fromCharCode(code) + ')');
  for (let y = 0; y < f.h; y++) {
    let s = '';
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      const b = P4[o + (bit >> 3)];
      s += ((b >> (7 - (bit & 7))) & 1) ? '#' : '.';
    }
    console.log('  ' + s);
  }
}
for (const f of fonts) for (const c of [0x41, 0x4f, 0x55, 0x61, 0x6f, 0x75, 0x73, 0x5b]) show(f, c);
