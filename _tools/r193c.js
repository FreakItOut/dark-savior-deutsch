// r193c.js — Glyphen mit Code-Basis testen
const fs = require('fs');
const B = fs.readFileSync('_work/0BOOT_eu.bin');
const base = parseInt(process.argv[2], 16);
const from = parseInt(process.argv[3] || '0x20', 16), to = parseInt(process.argv[4] || '0x60', 16);
const stride = parseInt(process.argv[5] || '8');
for (let c = from; c <= to; c++) {
  const off = base + c * stride;
  if (off + 8 > B.length) break;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = B[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  const ch = c >= 32 && c < 127 ? String.fromCharCode(c) : '?';
  console.log('0x' + c.toString(16).padStart(2, '0') + ' ' + ch + '  ' + rows.join('|'));
}
