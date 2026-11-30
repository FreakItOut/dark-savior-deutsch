// r777a.js — State: 12x12/16x16/12x16 (2 Byte/Zeile) Diagonal-Schrift suchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const sw = swap(ss);
function diag(d, o, w, h, rb, px) {
  let xs = [];
  for (let y = 0; y < h; y++) {
    const on = [];
    for (let x = 0; x < w; x++) { const bit = y * rb * 8 + x; if ((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) on.push(x); }
    if (!on.length) continue;
    if (px === 1 && on.length !== 1) return false;
    if (px === 2 && !(on.length === 2 && on[1] === on[0] + 1)) return false;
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
for (const [tag, d] of [['raw', ss], ['sw', sw]]) {
  for (const [w, h, rb] of [[12, 12, 2], [16, 16, 2], [12, 16, 2]]) {
    for (const px of [1, 2]) {
      const G = rb * h;
      let n = 0, first = -1;
      for (let o = 0; o + G * 0x60 < d.length; o++) {
        if (diag(d, o, w, h, rb, px)) { if (first < 0) first = o; n++; }
      }
      if (n) console.log(tag + ' ' + w + 'x' + h + ' px' + px + ': ' + n + ' erster @0x' + first.toString(16));
      else console.log(tag + ' ' + w + 'x' + h + ' px' + px + ': 0');
    }
  }
}
