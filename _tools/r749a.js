// r749a.js — 8x12-Font: Glyphen 0x20..0x40 einzeln zeigen (mit Bytes)
const fs = require('fs');
const p4 = fs.readFileSync('_work/PROGRAM004.bin');
const start = 0x15774, w = 8, h = 12, first = 0x21, gb = 12;
for (let code = 0x20; code <= 0x40; code++) {
  const o = start + (code - first) * gb;
  const rows = [];
  for (let y = 0; y < h; y++) {
    let s = '';
    for (let x = 0; x < w; x++) { const bit = y * w + x; s += ((p4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? '#' : '.'; }
    rows.push(s);
  }
  console.log('0x' + code.toString(16) + '  ' + p4.slice(o, o + gb).toString('hex') + '  ' + rows.join('|'));
}
