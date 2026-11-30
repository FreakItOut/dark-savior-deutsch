// r205f.js — 8x16-1bpp-Font rendern (16 B/Glyph)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const name = process.argv[2];
const base = parseInt(process.argv[3], 16);
const from = parseInt(process.argv[4] || '0', 10);
const count = parseInt(process.argv[5] || '26', 10);
const B = EU.readFile(name);
const rows = [];
for (let g = 0; g < count; g++) {
  const r = [];
  for (let y = 0; y < 16; y++) {
    let s = '';
    const v = B[base + (from + g) * 16 + y];
    for (let b = 7; b >= 0; b--) s += (v >> b) & 1 ? '#' : '.';
    r.push(s);
  }
  rows.push(r);
}
const perLine = 13;
for (let start = 0; start < count; start += perLine) {
  const chunk = rows.slice(start, start + perLine);
  console.log('--- Glyphen ' + (from + start) + '..' + (from + start + chunk.length - 1));
  for (let y = 0; y < 16; y++) console.log('   ' + chunk.map(r => r[y]).join(' '));
  console.log('');
}
