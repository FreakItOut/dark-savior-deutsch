// sstexbmp.js — Die Textur als BMP exportieren (mit der CRAM-Palette) — zum direkten Ansehen!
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
  const V1 = blocks.find(b => b.tag === 'VDP1');
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, V1VRAM: V1.data + 0x32, CRAM: V2.data + 0x124 + 0x80000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Die CRAM-Palette (die ersten 256 Eintraege als RGB)
const pal = [];
for (let i = 0; i < 256; i++) {
  const v = A.ss[A.CRAM + i * 2] | (A.ss[A.CRAM + i * 2 + 1] << 8);
  pal.push([(v >> 10) & 0x1F, (v >> 5) & 0x1F, v & 0x1F].map(c => Math.min(255, c * 8 + 4)));
}

function writeBMP(path, W, H, getIdx) {
  const rowSize = Math.ceil(W * 3 / 4) * 4;
  const dataSize = rowSize * H, fileSize = 54 + dataSize;
  const bmp = Buffer.alloc(fileSize);
  bmp.write('BM', 0);
  bmp.writeUInt32LE(fileSize, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28);
  bmp.writeUInt32LE(dataSize, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [r, g, b] = pal[getIdx(x, y) & 0xFF];
    const o = 54 + (H - 1 - y) * rowSize + x * 3;
    bmp[o] = b; bmp[o + 1] = g; bmp[o + 2] = r;
  }
  fs.writeFileSync(path, bmp);
  console.log(path + ': ' + W + 'x' + H);
}

const BASE = 0x51400;
// Hypothese A: 352 px breit, 28 Zeilen (stride 176)
writeBMP('_work/tex_352x28.bmp', 352, 28, (x, y) => {
  const b = A.ss[A.V1VRAM + BASE + y * 176 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
});
// Hypothese B: 704 px breit, 14 Zeilen (stride 352), Basis 0x51500
writeBMP('_work/tex_704x14.bmp', 704, 14, (x, y) => {
  const b = A.ss[A.V1VRAM + 0x51500 + y * 352 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
});
// Hypothese C: 704 px breit, 28 Zeilen (stride 352) ab 0x51400
writeBMP('_work/tex_704x28.bmp', 704, 28, (x, y) => {
  const b = A.ss[A.V1VRAM + BASE + y * 352 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
});
