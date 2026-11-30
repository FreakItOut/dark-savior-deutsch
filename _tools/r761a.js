// r761a.js — In einer Datei nach einer ASCII-8xS-1bpp-Schrift suchen (Heuristik)
const fs = require('fs');
const [file, S] = [process.argv[2] || '_work/PROGRAM506.bin', parseInt(process.argv[3] || '16', 10)];
const d = fs.readFileSync(file);
const W = 8, H = S, G = S;
function glyph(o, code) { return d.slice(o + (code - 0x20) * G, o + (code - 0x20) * G + G); }
function rows(g) { const r = []; for (let y = 0; y < H; y++) { const v = g[y]; const a = []; for (let x = 0; x < 8; x++) a.push((v >> (7 - x)) & 1); r.push(a); } return r; }
function ink(g) { let n = 0; for (const b of g) for (let i = 0; i < 8; i++) n += (b >> i) & 1; return n; }
function score(o) {
  let s = 0;
  const sp = glyph(o, 0x20);
  if (sp.every(b => b === 0)) s += 2;
  const dot = rows(glyph(o, 0x2e));
  const dotInkRows = dot.map((r, y) => [y, r.reduce((a, b) => a + b, 0)]).filter(x => x[1] > 0);
  if (dotInkRows.length && dotInkRows.every(([y]) => y >= H - 5) && dotInkRows.reduce((a, [, n]) => a + n, 0) <= 6) s += 2;
  const dash = rows(glyph(o, 0x2d));
  const dashRows = dash.map((r, y) => [y, r.reduce((a, b) => a + b, 0)]).filter(x => x[1] > 0);
  if (dashRows.length === 1 && dashRows[0][1] >= 3) s += 2;
  const A = rows(glyph(o, 0x41));
  if (A[0].reduce((a, b) => a + b, 0) <= 2 && A.some(r => r.reduce((a, b) => a + b, 0) >= 5)) s += 1;
  const N = glyph(o, 0x4e);
  if (ink(N) >= 10 && ink(N) <= 60) s += 1;
  const z = glyph(o, 0x30);
  if (ink(z) >= 10) s += 1;
  return s;
}
const best = [];
for (let o = 0; o + G * 0x5F < d.length; o++) {
  const s = score(o);
  if (s >= 6) best.push([s, o]);
}
best.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
console.log(file + ' S=' + S + ' Kandidaten: ' + best.length);
for (const [s, o] of best.slice(0, 12)) console.log('Score ' + s + ' @0x' + o.toString(16));
