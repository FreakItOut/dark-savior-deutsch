// r380a.js — Umlaut-Glyphen und Grundbuchstaben pixelgenau vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
function glyph(f, code) {
  const rows = [];
  const o = f.start + (code - f.first) * f.h;
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      r.push((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
function bbox(rows, y0, y1) {
  let minX = 99, maxX = -1;
  for (let y = y0; y < y1; y++) for (let x = 0; x < 8; x++) if (rows[y][x]) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
  return { minX, maxX };
}
for (const f of FONTS) {
  console.log('\n===== ' + f.name);
  const pairs = [[0x61, 0x5b], [0x6f, 0x5c], [0x75, 0x5d], [0x41, 0x5f], [0x4f, 0x60], [0x55, 0x7b]];
  for (const [base, uml] of pairs) {
    const b = glyph(f, base), u = glyph(f, uml);
    const bb = bbox(b, 0, f.h), ub = bbox(u, 0, f.h);
    console.log('\n' + String.fromCharCode(base) + ' (0x' + base.toString(16) + ')  Ink x=' + bb.minX + '..' + bb.maxX +
      '   ->  Umlaut 0x' + uml.toString(16) + '  Ink x=' + ub.minX + '..' + ub.maxX);
    for (let y = 0; y < f.h; y++) {
      const bs = b[y].map((v) => (v ? '#' : '.')).join('');
      const us = u[y].map((v) => (v ? '#' : '.')).join('');
      console.log('   ' + bs + '   |   ' + us + (bs !== us ? '   <<' : ''));
    }
  }
}
