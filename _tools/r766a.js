// r766a.js — 0BOOT: 8x16-Font-Kandidaten über 'K','L','M' (Code 0x4B..0x4D) verifizieren
const fs = require('fs');
const d = fs.readFileSync('_work/0BOOT_eu.bin');
function art(o, w, h) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    let s = '';
    for (let x = 0; x < w; x++) { const bit = y * w + x; s += ((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? '#' : '.'; }
    rows.push(s);
  }
  return rows;
}
function isL(g) {
  // Stab: eine Spalte rows 1..12 gleich; Fuss: row 13 mit >=4
  const cols = [];
  for (let x = 0; x < 8; x++) {
    let ok = true;
    for (let y = 1; y <= 12; y++) if (!((g[y] >> (7 - x)) & 1)) { ok = false; break; }
    if (ok) cols.push(x);
  }
  if (!cols.length) return false;
  const c = cols[0];
  let foot = 0;
  for (let x = 0; x < 8; x++) if ((g[13] >> (7 - x)) & 1) foot++;
  return foot >= 4 && ((g[13] >> (7 - c)) & 1);
}
const cands = [];
for (let base = 0; base + 16 * 0x60 < d.length; base++) {
  const L = d.slice(base + 0x2c * 16, base + 0x2d * 16);
  if (!isL(L)) continue;
  // M bei +16: row1..3 viele Pixel
  const M = d.slice(base + 0x2d * 16, base + 0x2e * 16);
  let mtop = 0; for (let y = 1; y < 5; y++) for (let x = 0; x < 8; x++) mtop += (M[y] >> (7 - x)) & 1;
  let minK = 0; for (let y = 1; y < 12; y++) for (let x = 0; x < 8; x++) minK += (d[base + 0x2b * 16 + y] >> (7 - x)) & 1;
  cands.push({ base, mtop, minK });
}
console.log('Kandidaten:', cands.length);
cands.sort((a, b) => b.mtop - a.mtop);
for (const c of cands.slice(0, 8)) {
  console.log('=== base 0x' + c.base.toString(16) + '  M-top=' + c.mtop + ' K-ink=' + c.minK);
  for (const code of [0x4b, 0x4c, 0x4d]) {
    console.log(' 0x' + code.toString(16) + ':');
    console.log(art(c.base + (code - 0x20) * 16, 8, 16).map(r => '   ' + r).join('\n'));
  }
}
