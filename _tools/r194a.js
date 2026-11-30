// r194a.js — Font-Bereich in PROGRAM.008 (EU vs FR) als 4bpp-Glyphen rendern
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const eu = EU.readFile('D_SAVIOR/PROGRAM.008');
const fr = FR.readFile('D_SAVIOR/PROGRAM.008');
const chars = ' .:-=+*#%@';
function render(buf, base, count, cols) {
  const out = [];
  let line = [];
  for (let g = 0; g < count; g++) {
    const rows = [];
    for (let y = 0; y < 8; y++) {
      let s = '';
      for (let x = 0; x < 8; x++) {
        const byte = buf[base + g * 32 + y * 4 + (x >> 1)];
        const v = (x & 1) ? (byte & 0xF) : (byte >> 4);
        s += v === 0 ? '.' : v >= 12 ? '#' : v >= 6 ? '+' : ':';
      }
      rows.push(s);
    }
    line.push(rows);
    if (line.length === cols) { out.push(line); line = []; }
  }
  if (line.length) out.push(line);
  return out;
}
function show(buf, base, count, label) {
  console.log('=== ' + label + '  @0x' + base.toString(16) + ' ===');
  const grid = render(buf, base, count, 8);
  for (const row of grid) {
    for (let y = 0; y < 8; y++) {
      let s = '';
      for (const g of row) s += g[y] + '  ';
      console.log('  ' + s);
    }
    console.log('');
  }
}
show(eu, 0x1c5e0, 16, 'EU PROGRAM.008');
show(fr, 0x1c5e0, 16, 'FR PROGRAM.008');
