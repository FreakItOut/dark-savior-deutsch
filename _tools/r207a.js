// r207a.js — 4bpp-Glyphen (8x16 = 64 B) in den 391K-Archiven rendern
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const file = process.argv[2];
const base = parseInt(process.argv[3], 16);
const cnt = parseInt(process.argv[4] || '8');
const eu = EU.readFile(file);
const fr = FR.readFile(file);
const ch = v => v === 0 ? '.' : v >= 12 ? '#' : v >= 6 ? '+' : v >= 2 ? ':' : ' ';
function art(buf, off) {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    let s = '';
    for (let x = 0; x < 8; x++) {
      const b = buf[off + y * 4 + (x >> 1)];
      s += ch((x & 1) ? (b & 0xF) : (b >> 4));
    }
    rows.push(s);
  }
  return rows;
}
for (let g = 0; g < cnt; g++) {
  const off = base + g * 64;
  if (off + 64 > eu.length) break;
  const a = art(eu, off), b = art(fr, off);
  const same = a.join('') === b.join('');
  console.log('--- glyph ' + g + ' @0x' + off.toString(16) + (same ? '' : '  (FR geaendert)'));
  for (let y = 0; y < 16; y++) console.log('   ' + a[y] + '   ' + b[y]);
}
