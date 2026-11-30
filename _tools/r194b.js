// r194b.js — FR-Fontbereich 0x2900..0x2d00 als 1bpp-Glyphen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const B = FR.readFile('0BOOT.BIN');
const base = parseInt(process.argv[2] || '0x2900', 16);
const n = parseInt(process.argv[3] || '128');
let line = [];
for (let g = 0; g < n; g++) {
  const off = base + g * 8;
  if (off + 8 > B.length) break;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = B[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  const hasInk = rows.some(r => r.includes('#'));
  line.push({ off, rows, hasInk });
  if (line.length === 4) {
    console.log(line.map(x => '     @0x' + x.off.toString(16).padEnd(6)).join(' '));
    for (let y = 0; y < 8; y++) console.log(line.map(x => x.rows[y]).join('  '));
    console.log('');
    line = [];
  }
}
