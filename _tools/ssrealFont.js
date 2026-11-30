// ssrealFont.js — DER DIALOG-FONT: 0x1FC4-0xC6D8 als 4bpp-Tiles!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BASE = 0x1FC4, END = 0xC6D8;
function sheet(name, cellW, cellH, cols, maxCells) {
  const cellB = (cellW * cellH) / 2; // 4bpp
  const cells = Math.min(Math.floor((END - BASE) / cellB), maxCells);
  const rows = Math.ceil(cells / cols);
  const W = cols * cellW, H = rows * cellH;
  const rs = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rs * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
  for (let c = 0; c < cells; c++) {
    const cb = BASE + c * cellB;
    const gx = (c % cols) * cellW, gy = Math.floor(c / cols) * cellH;
    for (let y = 0; y < cellH; y++) for (let x = 0; x < cellW; x++) {
      const by = E[cb + y * (cellW >> 1) + (x >> 1)] || 0;
      const n = ((x & 1) ? (by & 0xF) : (by >> 4)) & 0xF;
      const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(30 + n * 9);
      const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
      bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
    }
  }
  fs.writeFileSync('_work/' + name + '.bmp', bmp);
  console.log(name + ': ' + cells + ' Zellen (' + W + 'x' + H + ')');
}
sheet('font8x8', 8, 8, 32, 1336);
sheet('font16x16', 16, 16, 16, 334);
