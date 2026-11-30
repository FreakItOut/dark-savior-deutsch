// ssfontbmp.js — Die Font-Bank als BMP: die Zell-Struktur sichtbar!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408, LEN = 15616;

function writeBMP(path2, W, H, getNib) {
  const rowSize = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rowSize * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * H, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = getNib(x, y) & 0xF;
    // 0xF = weiss (bg), 0 = schwarz (Tinte), dazwischen = grau
    const v = n === 0xF ? 255 : Math.round(255 * n / 0xF);
    const o = 54 + (H - 1 - y) * rowSize + x * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
  fs.writeFileSync(path2, bmp);
  console.log(path2 + ': ' + W + 'x' + H);
}
// 4bpp: 128 px = 64 B/row -> 15616/64 = 244 Zeilen
writeBMP('_work/fontbank_raw.bmp', 128, 244, (x, y) => {
  const b = F[BASE + y * 64 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
});
// 4bpp: 256 px (128 B/row) = 122 Zeilen -> die 2-Strip-Variante
writeBMP('_work/fontbank_raw2.bmp', 256, 122, (x, y) => {
  const b = F[BASE + y * 128 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
});
