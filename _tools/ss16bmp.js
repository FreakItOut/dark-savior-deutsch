// ss16bmp.js — Die 16bpp-Kandidaten als BMP: 0x27400, 0x77000, 0xAC00, 0x77800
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
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

function writeBMP16(path, base, W, H) {
  const rowSize = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rowSize * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * H, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = A.V1VRAM + base + y * W * 2 + x * 2;
    const v = A.ss[o] | (A.ss[o + 1] << 8);
    let r = 0, g = 0, b = 0;
    if (v & 0x8000) { r = ((v >> 10) & 0x1F) * 8; g = ((v >> 5) & 0x1F) * 8; b = (v & 0x1F) * 8; }
    else { r = g = b = (v === 0) ? 255 : 40; } // 0 = weiss (der Hintergrund), der Rest = dunkelgrau
    const d = 54 + (H - 1 - y) * rowSize + x * 3;
    bmp[d] = Math.min(255, b); bmp[d + 1] = Math.min(255, g); bmp[d + 2] = Math.min(255, r);
  }
  fs.writeFileSync(path, bmp);
  console.log(path + ' (' + W + 'x' + H + ')');
}
// Die Kandidaten: je 0x1000 B, die Breiten 512 und 352
writeBMP16('_work/v16_27400_512.bmp', 0x27400, 512, 16);
writeBMP16('_work/v16_27400_352.bmp', 0x27400, 352, 23);
writeBMP16('_work/v16_77000_512.bmp', 0x77000, 512, 16);
writeBMP16('_work/v16_AC00_512.bmp', 0xAC00, 512, 16);
writeBMP16('_work/v16_27400_704.bmp', 0x27400, 704, 11);
