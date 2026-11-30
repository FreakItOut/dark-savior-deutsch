// r772a.js — State: 4bpp/2bpp '\'-Diagonale (8x16/8x12) in VRAM suchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const VDP1 = 0x107b96 + 0x34, VDP1LEN = 0x80000;
const VDP2 = 0x1c7bd6 + 0x1124, VDP2LEN = 0x80000;
function px(d, base, x, y, bpp) {
  const rowBytes = 8 * bpp / 8;
  const o = base + y * rowBytes + ((x * bpp) >> 3);
  const b = d[o];
  return (b >> (8 - bpp - (((x * bpp) & 7)))) & ((1 << bpp) - 1);
}
function diag(d, o, w, h, bpp) {
  let cnt = 0, xs = [];
  for (let y = 0; y < h; y++) {
    let n = 0, x = -1;
    for (let xx = 0; xx < w; xx++) if (px(d, o, xx, y, bpp)) { n++; x = xx; }
    if (n === 0) continue;
    if (n !== 1) return false;
    cnt++; xs.push([y, x]);
  }
  if (cnt < h * 0.6) return false;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i][0] !== xs[i - 1][0] + 1) return false;
    const dx = xs[i][1] - xs[i - 1][1];
    if (dx < 0 || dx > 1) return false;
  }
  return xs[xs.length - 1][1] - xs[0][1] >= Math.floor(h / 3);
}
for (const [name, start, len] of [['VDP1', VDP1, VDP1LEN], ['VDP2', VDP2, VDP2LEN]]) {
  const d = ss.slice(start, start + len);
  for (const bpp of [4, 8]) {
    for (const [w, h] of [[8, 12], [8, 16]]) {
      const hits = [];
      const G = w * h * bpp / 8;
      for (let o = 0; o + G < d.length; o++) if (diag(d, o, w, h, bpp)) hits.push(o);
      if (hits.length) {
        console.log(name + ' ' + bpp + 'bpp ' + w + 'x' + h + ': ' + hits.length);
        for (const o of hits.slice(0, 8)) {
          const base = o - (0x5c - 0x20) * G;
          if (base >= 0) {
            let ink = 0;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px(d, base, x, y, bpp)) ink++;
            console.log('   \\ @0x' + (start + o).toString(16) + ' Basis 0x' + (start + base).toString(16) + ' space-ink=' + ink);
          }
        }
      }
    }
  }
}
