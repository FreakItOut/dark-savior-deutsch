// r780a.js — 514/515/506/0BOOT: 4bpp '\'-Diagonale (8x12/8x16) suchen
const fs = require('fs');
for (const file of ['_work/PROGRAM514.bin', '_work/PROGRAM515.bin', '_work/PROGRAM506.bin', '_work/0BOOT_eu.bin']) {
  const d = fs.readFileSync(file);
  for (const [w, h] of [[8, 12], [8, 16]]) {
    const G = w * h * 4 / 8;
    for (let o = 0; o + G * 0x60 < d.length; o++) {
      let xs = [], ok = true;
      for (let y = 0; y < h; y++) {
        const on = [];
        for (let x = 0; x < w; x++) {
          const bit = y * w * 4 + x * 4;
          const b = d[o + (bit >> 3)];
          const v = (b >> (8 - 4 - (bit & 7))) & 15;
          if (v) on.push(x);
        }
        if (!on.length) continue;
        if (on.length !== 1) { ok = false; break; }
        xs.push([y, on[0]]);
      }
      if (!ok || xs.length < h * 0.5) continue;
      for (let i = 1; i < xs.length; i++) {
        if (xs[i][0] !== xs[i - 1][0] + 1) { ok = false; break; }
        const dx = xs[i][1] - xs[i - 1][1];
        if (dx < 0 || dx > 1) { ok = false; break; }
      }
      if (!ok) continue;
      if (xs[xs.length - 1][1] - xs[0][1] < Math.floor(h / 4)) continue;
      const base = o - (0x5c - 0x21) * G;
      if (base < 0) continue;
      console.log(file + ' ' + w + 'x' + h + ' 4bpp \\@0x' + o.toString(16) + ' Basis 0x' + base.toString(16));
    }
  }
}
console.log('fertig');
