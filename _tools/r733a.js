// r733a.js — Glyphen 0x5B..0x60 + 0x7B in beiden Originalschriften als ASCII zeigen
const fs = require('fs');
const p4 = fs.readFileSync('_work/PROGRAM004.bin');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
for (const f of FONTS) {
  console.log('=== ' + f.name);
  for (const code of [0x41, 0x5b, 0x5c, 0x5d, 0x5e, 0x5f, 0x60, 0x6f, 0x7b]) {
    const gb = Math.ceil(f.w * f.h / 8);
    const o = f.start + (code - f.first) * gb;
    const rows = [];
    for (let y = 0; y < f.h; y++) {
      let s = '';
      for (let x = 0; x < f.w; x++) { const bit = y * f.w + x; s += ((p4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? '#' : '.'; }
      rows.push(s);
    }
    console.log('0x' + code.toString(16) + ' ' + JSON.stringify(String.fromCharCode(code)));
    console.log(rows.map(r => '   ' + r).join('\n'));
  }
}
