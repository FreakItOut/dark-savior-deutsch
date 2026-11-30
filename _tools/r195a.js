// r195a.js — 391KB-Archiv @0x1c5e0 als 1bpp-8x8-Font rendern (116 Glyphen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const B = EU.readFile('D_SAVIOR/PROGRAM.008');
const base = parseInt(process.argv[2] || '0x1c5e0', 16);
const n = parseInt(process.argv[3] || '116');
let line = [];
for (let g = 0; g < n; g++) {
  const off = base + g * 8;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = B[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  line.push({ off, rows });
  if (line.length === 6) {
    console.log(line.map(x => '#' + String((x.off - base) / 8).padStart(3) + ' @0x' + x.off.toString(16).padEnd(7)).join(' '));
    for (let y = 0; y < 8; y++) console.log(line.map(x => x.rows[y]).join('  '));
    console.log('');
    line = [];
  }
}
