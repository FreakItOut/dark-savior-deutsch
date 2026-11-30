// sscrop.js — Die Band-Crops: 3 Bänder, je 6x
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
const bands = [[16, 40], [88, 112], [160, 190]];
const W = 128, BH = 26, H = BH * bands.length;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
bands.forEach(([y0], bi) => {
  for (let y = 0; y < BH; y++) for (let x = 0; x < W; x++) {
    const n = pix(x, y0 + y) & 0xF;
    const v = n === 0xF ? 255 : Math.round(255 * n / 0xF);
    const o = 54 + (H - 1 - (bi * BH + y)) * rs + x * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/bands.bmp', bmp);
console.log('_work/bands.bmp (3 Baender)');
