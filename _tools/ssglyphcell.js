// ssglyphcell.js — Die Char-Tabellen-Glyphen als 16x16-Zellen (BMP)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408;
const IDS = [0x14, 0x17, 0x18, 0x19, 0x1C, 0x1D, 0x30, 0x3A];
const CW = 16, CH = 16, N = IDS.length;
const W = CW * N, H = CH;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
IDS.forEach((id, gi) => {
  const cellBase = BASE + id * 128;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const b = F[cellBase + y * 8 + (x >> 1)];
    const n = ((x & 1) ? (b >> 4) : (b & 0xF)) & 0xF;
    const v = n === 0xF ? 255 : Math.round(255 * n / 0xF);
    const o = 54 + (H - 1 - y) * rs + (gi * CW + x) * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/glyphcells.bmp', bmp);
console.log('_work/glyphcells.bmp (' + W + 'x' + H + ')');
