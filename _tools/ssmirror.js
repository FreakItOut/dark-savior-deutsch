// ssmirror.js — Die Font-Band: normal vs h-gespiegelt vs v-gespiegelt (BMP)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408;
function pix(x, y) {
  const b = F[BASE + y * 64 + (x >> 1)];
  return (x & 1) ? (b >> 4) : (b & 0xF);
}
// Ein Bild: 4 Varianten untereinander (je 128x48 px Band)
const W = 128, BH = 48, VARIANTS = 4, H = BH * VARIANTS;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
for (let v = 0; v < VARIANTS; v++) {
  for (let y = 0; y < BH; y++) for (let x = 0; x < W; x++) {
    let sx = x, sy = y;
    if (v & 1) sx = W - 1 - x;      // h-flip
    if (v & 2) sy = BH - 1 - y;     // v-flip
    const n = pix(sx, sy + 8) & 0xF;
    const val = n === 0xF ? 255 : Math.round(255 * n / 0xF);
    const o = 54 + (H - 1 - (v * BH + y)) * rs + x * 3;
    bmp[o] = val; bmp[o + 1] = val; bmp[o + 2] = val;
  }
}
fs.writeFileSync('_work/mirror4.bmp', bmp);
console.log('_work/mirror4.bmp: 4 Varianten (normal, h, v, hv)');
