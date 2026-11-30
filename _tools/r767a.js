// r767a.js — 12x12-1bpp (18 B/Glyph) Font-Suche über K/L/M
const fs = require('fs');
const [file] = [process.argv[2]];
const d = fs.readFileSync(file);
const W = 12, H = 12, G = 18;
function bits(o) {
  const r = [];
  for (let y = 0; y < H; y++) { const a = []; for (let x = 0; x < W; x++) { const bit = y * W + x; a.push((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1); } r.push(a); }
  return r;
}
function isL(g) {
  for (let x = 0; x < W; x++) {
    let ok = true;
    for (let y = 1; y <= 9; y++) if (!g[y][x]) { ok = false; break; }
    if (!ok) continue;
    let foot = 0; for (let xx = 0; xx < W; xx++) if (g[10][xx]) foot++;
    if (foot >= 5 && g[10][x]) return true;
  }
  return false;
}
const cands = [];
for (let base = 0; base + G * 0x60 < d.length; base++) {
  const L = bits(base + 0x2c * G);
  if (!isL(L)) continue;
  const M = bits(base + 0x2d * G);
  let mtop = 0; for (let y = 1; y < 4; y++) for (let x = 0; x < W; x++) mtop += M[y][x];
  const sp = bits(base);
  let spin = sp.flat().reduce((a, b) => a + b, 0);
  cands.push({ base, mtop, spin });
}
console.log(file + ' Kandidaten: ' + cands.length);
cands.sort((a, b) => (a.spin - b.spin) || (b.mtop - a.mtop));
for (const c of cands.slice(0, 5)) {
  console.log('=== base 0x' + c.base.toString(16) + ' mtop=' + c.mtop + ' space-ink=' + c.spin);
  for (const code of [0x4b, 0x4c, 0x4d]) {
    console.log(' 0x' + code.toString(16));
    console.log(bits(c.base + (code - 0x20) * G).map(r => '   ' + r.map(b => b ? '#' : '.').join('')).join('\n'));
  }
}
