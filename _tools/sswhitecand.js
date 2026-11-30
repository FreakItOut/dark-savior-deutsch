// sswhitecand.js — Die 0-Nibble-Hotspots im VDP2-VRAM als BMPs
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, VRAM: V2.data + 0x124 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const CAND = [0x79E00, 0x4000, 0x72C00, 0x3FE00, 0x20600, 0x76200];
const W = 128, H = 64, COLS = 2;
const rows = Math.ceil(CAND.length / COLS);
const IMGW = W * COLS, IMGH = H * rows;
const rs = Math.ceil(IMGW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * IMGH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * IMGH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(IMGW, 18); bmp.writeInt32LE(IMGH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * IMGH, 34);
CAND.forEach((base, ci) => {
  const gx = (ci % COLS) * W, gy = Math.floor(ci / COLS) * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = A.ss[A.VRAM + base + y * 64 + (x >> 1)];
    const n = ((x & 1) ? (b >> 4) : (b & 0xF)) & 0xF;
    // 0 = WEISS (der Text!), F = transparent = schwarz, Rest = grau
    const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(64 + n * 10);
    const o = 54 + (IMGH - 1 - (gy + y)) * rs + (gx + x) * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/whitecand.bmp', bmp);
console.log('_work/whitecand.bmp (' + IMGW + 'x' + IMGH + ')');
