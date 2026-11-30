// r205b.js — 16x16-1bpp-Glyphen (32 B) in 0BOOT.BIN vergleichen (EU vs FR)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const eu = EU.readFile('0BOOT.BIN');
const fr = FR.readFile('0BOOT.BIN');
const base = parseInt(process.argv[2] || '0x2900', 16);
const count = parseInt(process.argv[3] || '16');
function art(buf, off) {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    const hi = buf[off + y * 2], lo = buf[off + y * 2 + 1];
    let s = '';
    for (let b = 7; b >= 0; b--) s += (hi >> b) & 1 ? '#' : '.';
    for (let b = 7; b >= 0; b--) s += (lo >> b) & 1 ? '#' : '.';
    rows.push(s);
  }
  return rows;
}
for (let g = 0; g < count; g++) {
  const off = base + g * 32;
  if (off + 32 > eu.length) break;
  const a = art(eu, off), b = art(fr, off);
  const same = a.join('') === b.join('');
  console.log('--- glyph ' + g + ' @0x' + off.toString(16) + (same ? '  (gleich)' : '  (FR geaendert)'));
  for (let y = 0; y < 16; y++) console.log('   ' + a[y] + '   ' + b[y]);
}
