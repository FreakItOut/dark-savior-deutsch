// ssbigtiles.js — Die Top-Weiss-Tiles als Grossbild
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
const V = A.VRAM;
const T = [0x103e0, 0x10ca0, 0x60720, 0x618e0, 0x60b40, 0x60c00, 0x61940, 0x73660, 0x60860, 0x60940, 0x10de0, 0x10e60];
const W = T.length * 8, H = 8;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
T.forEach((off, ti) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const b = A.ss[V + off + y * 4 + (x >> 1)];
    const n = ((x & 1) ? (b & 0xF) : (b >> 4)) & 0xF;
    const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(40 + n * 12);
    const o = 54 + (H - 1 - y) * rs + (ti * 8 + x) * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/bigtiles.bmp', bmp);
console.log('bigtiles: ' + W + 'x' + H);
