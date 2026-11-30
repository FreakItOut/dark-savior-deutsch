// r387a.js — Grossbuchstaben-Umlaute als ASCII zeigen (Kollisionen pruefen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = {
  '8x12': { start: 0x15774, w: 8, h: 12, first: 0x21 },
  '8x15': { start: 0x15c3a, w: 8, h: 15, first: 0x21 },
};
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
function variant(f, baseCode, shift, dotRows, cols) {
  const base = glyph(f, baseCode);
  const g = Array.from({ length: f.h }, () => new Array(8).fill(0));
  for (let y = 0; y < f.h; y++) {
    const sy = y - shift;
    if (sy < 0 || sy >= f.h) continue;
    g[y] = base[sy].slice();
  }
  for (const y of dotRows) for (const x of cols) g[y][x] = 1;
  return g;
}
for (const name of ['8x15', '8x12']) {
  const f = FONTS[name];
  console.log('\n=== ' + name + '  A original / shift1+1Zeile / shift2+2Zeilen');
  const variants = [
    ['A', glyph(f, 0x41)],
    ['v2', variant(f, 0x41, 1, [0], [1, 2, 5, 6])],
    ['v1', variant(f, 0x41, 2, [0, 1], [1, 2, 5, 6])],
  ];
  for (let y = 0; y < f.h; y++) {
    console.log('  ' + variants.map(([, g]) => g[y].map((v) => (v ? '#' : '.')).join('')).join('   '));
  }
}
