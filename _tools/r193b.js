// r193b.js — Fontbereich als Glyphenraster ausgeben
const fs = require('fs');
const B = fs.readFileSync('_work/0BOOT_eu.bin');
const base = parseInt(process.argv[2] || '0x2b00', 16);
const count = parseInt(process.argv[3] || '64');
for (let g = 0; g < count; g++) {
  const off = base + g * 8;
  if (off + 8 > B.length) break;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = B[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  console.log('g' + String(g).padStart(3) + ' @0x' + off.toString(16) + '  ' + rows.slice(0, 7).join('|'));
}
