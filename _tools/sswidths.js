// sswidths.js — Die Bitmap-Breite testen: 256/320/352/384/448/512/640 px
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const CRAM = 0x247cfa;
function pal(i) {
  const v = ss[CRAM + i * 2] | (ss[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}
// Die Render: die Breite w (px), das 4bpp = w/2 B/row
for (const w of [256, 320, 352, 384, 512]) {
  const bpr = w / 2;
  const h = Math.min(200, Math.floor(0xA500 / bpr));
  const buf = Buffer.alloc(54 + w * 3 * h);
  buf.write('BM', 0);
  buf.writeUInt32LE(buf.length, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18);
  buf.writeInt32LE(h, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(w * 3 * h, 34);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const b = ss[VRAM + 0x7C000 + y * bpr + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      const p = nib === 0 ? [0, 0, 0] : pal(nib);
      const dst = 54 + ((h - 1 - y) * w + x) * 3;
      buf[dst] = p[2]; buf[dst + 1] = p[1]; buf[dst + 2] = p[0];
    }
  }
  fs.writeFileSync('_work/w' + w + '.bmp', buf);
  console.log('w' + w + ': ' + h + ' rows');
}
