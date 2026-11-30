// r764a.js — Im State (OTHR) nach 12x12-1bpp-ASCII-Schrift suchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const OTHR = 0x248d1a, SIZE = 0x26282c;
const raw = ss.slice(OTHR, OTHR + SIZE);
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const W = 12, H = 12, BPP = 1;
const G = W * H * BPP / 8; // 18
function px(g, x, y) { const bit = y * W + x; return (g[bit >> 3] >> (7 - (bit & 7))) & 1; }
function ink(g) { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) n += px(g, x, y); return n; }
function rowInk(g) { const r = []; for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x++) n += px(g, x, y); r.push(n); } return r; }
function score(d, o) {
  const gl = (c) => d.slice(o + (c - 0x20) * G, o + (c - 0x20) * G + G);
  let s = 0;
  if (ink(gl(0x20)) === 0) s += 2;
  const dot = rowInk(gl(0x2e)).map((n, y) => [y, n]).filter(x => x[1]);
  if (dot.length && dot.every(([y]) => y >= H - 4) && dot.reduce((a, [, n]) => a + n, 0) <= 6) s += 2;
  const dash = rowInk(gl(0x2d)).map((n, y) => [y, n]).filter(x => x[1]);
  if (dash.length === 1 && dash[0][1] >= 4) s += 2;
  const A = rowInk(gl(0x41));
  if (A[0] <= 3 && A.some(n => n >= 6)) s += 1;
  if (ink(gl(0x30)) >= 12) s += 1;
  return s;
}
for (const [tag, d] of [['raw', raw], ['sw', swap(raw)]]) {
  const best = [];
  for (let o = 0; o + G * 0x5F < d.length; o++) { const s = score(d, o); if (s >= 6) best.push([s, o]); }
  best.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  console.log(tag + ' 12x12 Kandidaten: ' + best.length);
  for (const [s, o] of best.slice(0, 10)) console.log('  Score ' + s + ' @0x' + o.toString(16));
}
