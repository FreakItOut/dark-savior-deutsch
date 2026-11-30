// r750a.js — FR-PROGRAM.004: Glyphen 0x2D/0x31/0x37 in 8x12 und 8x15 ansehen
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_D_SAVIOR_PROGRAM.004');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
for (const f of FONTS) {
  console.log('=== ' + f.name);
  for (const code of [0x2d, 0x31, 0x37, 0x5b, 0x5c]) {
    const gb = Math.ceil(f.w * f.h / 8);
    const o = f.start + (code - f.first) * gb;
    for (const [tag, b] of [['EU', eu], ['FR', fr]]) {
      const rows = [];
      for (let y = 0; y < f.h; y++) {
        let s = '';
        for (let x = 0; x < f.w; x++) { const bit = y * f.w + x; s += ((b[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? '#' : '.'; }
        rows.push(s);
      }
      console.log('0x' + code.toString(16) + ' ' + tag + ' ' + b.slice(o, o + gb).toString('hex') + '  ' + rows.join('|'));
    }
  }
}
