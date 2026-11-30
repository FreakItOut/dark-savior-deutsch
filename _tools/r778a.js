// r778a.js — Alle Dateien: '/'-Diagonale (gespiegelt) als 0x5C-Glyph suchen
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
function rows(d, o, w, h) {
  const r = [];
  for (let y = 0; y < h; y++) { const a = []; for (let x = 0; x < w; x++) { const bit = y * w + x; a.push((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1); } r.push(a); }
  return r;
}
function diagUp(g, w, h, px) {
  let xs = [];
  for (let y = 0; y < h; y++) {
    const on = [];
    for (let x = 0; x < w; x++) if (g[y][x]) on.push(x);
    if (!on.length) continue;
    if (px === 1 && on.length !== 1) return false;
    if (px === 2 && !(on.length === 2 && on[1] === on[0] + 1)) return false;
    xs.push([y, on[0]]);
  }
  if (xs.length < h * 0.5) return false;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i][0] !== xs[i - 1][0] + 1) return false;
    const dx = xs[i - 1][1] - xs[i][1];
    if (dx < 0 || dx > 1) return false;
  }
  return xs[0][1] - xs[xs.length - 1][1] >= Math.floor(h / 4);
}
let total = 0;
for (const f of files) {
  if (f.size < 0x1000) continue;
  if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > track.length) continue;
  const d = F.payload(f.extent, Math.ceil(f.size / 2048)).slice(0, f.size);
  for (const [w, h, G] of [[8, 12, 12], [8, 15, 15], [8, 16, 16]]) {
    for (const px of [1, 2]) {
      for (let o = 0; o + G * 0x60 < d.length; o++) {
        if (!diagUp(rows(d, o, w, h), w, h, px)) continue;
        const base = o - (0x5c - 0x21) * G;
        if (base < 0) continue;
        const inkA = rows(d, base + (0x41 - 0x21) * G, w, h).flat().reduce((a, b) => a + b, 0);
        if (inkA < 8) continue;
        console.log(f.path + ' ' + w + 'x' + h + ' px' + px + ' /@0x' + o.toString(16) + ' Basis 0x' + base.toString(16));
        total++;
      }
    }
  }
}
console.log('Treffer:', total);
