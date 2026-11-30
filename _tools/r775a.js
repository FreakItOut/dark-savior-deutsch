// r775a.js — Alle Dateien: 1px/2px-Diagonalen in 12x12, 16x16, 12x16 (Satz 2 Byte/Zeile)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const track = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
const F = makeFsm(track);
const files = [];
(function walk(lba, prefix) {
  for (const e of F.readDir(lba)) {
    if (e.name === '.' || e.name === '..') continue;
    if (e.dir) walk(e.extent, prefix + e.name + '/');
    else files.push({ path: prefix + e.name, extent: e.extent, size: e.size });
  }
})(20, '');
// Zeile = rowBytes Bytes, Pixel MSB-first
function diag(d, o, w, h, rowBytes, px) {
  let xs = [];
  for (let y = 0; y < h; y++) {
    const on = [];
    for (let x = 0; x < w; x++) {
      const bit = y * rowBytes * 8 + x;
      if ((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) on.push(x);
    }
    if (!on.length) continue;
    if (px === 1 && on.length !== 1) return false;
    if (px === 2 && (on.length !== 2 || on[1] !== on[0] + 1)) return false;
    xs.push([y, on[0]]);
  }
  if (xs.length < h * 0.5) return false;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i][0] !== xs[i - 1][0] + 1) return false;
    const dx = xs[i][1] - xs[i - 1][1];
    if (dx < 0 || dx > 1) return false;
  }
  return xs[xs.length - 1][1] - xs[0][1] >= Math.floor(h / 4);
}
const GEOS = [[12, 12, 2], [16, 16, 2], [12, 16, 2], [16, 12, 2]];
let total = 0;
for (const f of files) {
  if (f.size < 0x2000) continue;
  if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > track.length) continue;
  const d = F.payload(f.extent, Math.ceil(f.size / 2048)).slice(0, f.size);
  for (const [w, h, rb] of GEOS) {
    const G = rb * h;
    for (const px of [1, 2]) {
      for (let o = 0; o + G * 0x60 < d.length; o++) {
        if (!diag(d, o, w, h, rb, px)) continue;
        const base = o - (0x5c - 0x21) * G;
        if (base < 0) continue;
        console.log(f.path + ' ' + w + 'x' + h + ' px' + px + ' \\@0x' + o.toString(16) + ' Basis 0x' + base.toString(16));
        total++;
        if (total > 40) { console.log('...'); process.exit(0); }
      }
    }
  }
}
console.log('Treffer:', total);
