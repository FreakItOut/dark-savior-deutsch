// r758a.js — 0BOOT: '!'-Glyph (senkrechter Balken mit Punkt) suchen -> Font-Basis
const fs = require('fs');
const d = fs.readFileSync('_work/0BOOT_eu.bin');
function rowsAt(o) {
  const r = [];
  for (let y = 0; y < 12; y++) r.push(d[o + y]);
  return r;
}
function bits(v) { const a = []; for (let x = 0; x < 8; x++) a.push((v >> (7 - x)) & 1); return a; }
const hits = [];
for (let o = 0x2400; o < 0x3000; o++) {
  const r = rowsAt(o);
  // Suche Spalte c: rows 1..6 gesetzt, row 7..8 leer, rows 9..10 gesetzt (Punkt)
  for (let c = 0; c < 8; c++) {
    const b = r.map(bits);
    const col = (y) => b[y][c];
    const stem = [1, 2, 3, 4, 5, 6].every(y => col(y) === 1 && b[y].reduce((s, v) => s + v, 0) === 1);
    const gap = col(7) === 0 && col(8) === 0;
    const dot = [9, 10].some(y => col(y) === 1 && b[y].reduce((s, v) => s + v, 0) === 1);
    if (stem && gap && dot) hits.push({ o, c, r });
  }
}
console.log('Treffer:', hits.length);
for (const h of hits.slice(0, 10)) {
  console.log('@0x' + h.o.toString(16) + ' Spalte ' + h.c + '  ' + h.r.map(v => v.toString(16).padStart(2, '0')).join(' '));
  for (const v of h.r) console.log('   ' + bits(v).map(b => b ? '#' : '.').join(''));
}
