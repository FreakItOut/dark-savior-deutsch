// r776a.js — State: 4bpp-'\' mit 2px Strich (Outline-Schrift) suchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const sw = swap(ss);
function px(d, base, x, y, bpp) {
  const rb = 8 * bpp / 8;
  const b = d[base + y * rb + ((x * bpp) >> 3)];
  return (b >> (8 - bpp - (((x * bpp) & 7)))) & ((1 << bpp) - 1);
}
for (const [tag, d] of [['raw', ss], ['sw', sw]]) {
  for (const bpp of [4]) {
    for (const [w, h] of [[8, 16], [8, 12]]) {
      const G = w * h * bpp / 8;
      let n = 0;
      for (let o = 0; o + G < d.length; o++) {
        let xs = [], ok = true;
        for (let y = 0; y < h; y++) {
          const on = [];
          for (let x = 0; x < w; x++) if (px(d, o, x, y, bpp)) on.push(x);
          if (!on.length) continue;
          if (on.length < 2 || on.length > 4) { ok = false; break; }
          // zusammenhaengend?
          for (let i = 0; i < on.length; i++) if (i && on[i] !== on[i - 1] + 1) { ok = false; break; }
          if (!ok) break;
          xs.push([y, on[0]]);
        }
        if (!ok || xs.length < h * 0.5) continue;
        for (let i = 1; i < xs.length; i++) {
          if (xs[i][0] !== xs[i - 1][0] + 1) { ok = false; break; }
          const dx = xs[i][1] - xs[i - 1][1];
          if (dx < 0 || dx > 1) { ok = false; break; }
        }
        if (ok && xs[xs.length - 1][1] - xs[0][1] >= Math.floor(h / 3)) {
          if (n < 10) console.log(tag + ' ' + bpp + 'bpp ' + w + 'x' + h + ' @0x' + o.toString(16));
          n++;
        }
      }
      console.log(tag + ' ' + w + 'x' + h + ': ' + n);
    }
  }
}
