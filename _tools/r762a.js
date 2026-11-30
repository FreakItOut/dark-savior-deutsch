// r762a.js — ASCII-Font-Suche für bpp=2/4 (8 x H), Datei + H + bpp
const fs = require('fs');
const [file, Hs, bps] = [process.argv[2], parseInt(process.argv[3], 10), parseInt(process.argv[4], 10)];
const H = Hs, BPP = bps;
const d = fs.readFileSync(file);
const G = 8 * H * BPP / 8;
function px(g, x, y) {
  const bit = (y * 8 + x) * BPP;
  const b = g[bit >> 3];
  const v = (b >> (8 - BPP - (bit & 7))) & ((1 << BPP) - 1);
  return v;
}
function glyph(o, code) { return d.slice(o + (code - 0x20) * G, o + (code - 0x20) * G + G); }
function ink(g) { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < 8; x++) if (px(g, x, y)) n++; return n; }
function rowsInk(g) { const r = []; for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < 8; x++) if (px(g, x, y)) n++; r.push(n); } return r; }
function score(o) {
  let s = 0;
  if (ink(glyph(o, 0x20)) === 0) s += 2;
  const dr = rowsInk(glyph(o, 0x2e));
  const nz = dr.map((n, y) => [y, n]).filter(x => x[1] > 0);
  if (nz.length && nz.every(([y]) => y >= H - 5) && nz.reduce((a, [, n]) => a + n, 0) <= 8) s += 2;
  const dd = rowsInk(glyph(o, 0x2d));
  const nz2 = dd.map((n, y) => [y, n]).filter(x => x[1] > 0);
  if (nz2.length === 1 && nz2[0][1] >= 3) s += 2;
  const A = rowsInk(glyph(o, 0x41));
  if (A[0] <= 3 && A.some(n => n >= 5)) s += 1;
  const z = ink(glyph(o, 0x30));
  if (z >= 10 && z <= 100) s += 1;
  return s;
}
const best = [];
for (let o = 0; o + G * 0x5F < d.length; o++) { const s = score(o); if (s >= 6) best.push([s, o]); }
best.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
console.log(file + ' H=' + H + ' bpp=' + BPP + ' G=' + G + ' Kandidaten: ' + best.length);
for (const [s, o] of best.slice(0, 10)) console.log('Score ' + s + ' @0x' + o.toString(16));
