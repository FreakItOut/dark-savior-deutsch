// r205e.js — Fontausrichtung: 8 Byte-Verschiebungen testen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const name = process.argv[2];
const base0 = parseInt(process.argv[3], 16);
const B = EU.readFile(name);
for (let sh = 0; sh < 8; sh++) {
  const base = base0 + sh;
  console.log('=== shift ' + sh + '  (0x' + base.toString(16) + ')');
  // 6 Glyphen ab base+8
  const rows = [];
  for (let g = 1; g <= 6; g++) {
    const r = [];
    for (let y = 0; y < 8; y++) {
      let s = '';
      for (let b = 7; b >= 0; b--) s += (B[base + g * 8 + y] >> b) & 1 ? '#' : '.';
      r.push(s);
    }
    rows.push(r);
  }
  for (let y = 0; y < 8; y++) console.log('   ' + rows.map(r => r[y]).join(' '));
}
