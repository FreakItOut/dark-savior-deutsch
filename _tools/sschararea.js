// sschararea.js — Der VDP2-VRAM 0x50000-0x54000 als Bitmap (die Font-Tiles!)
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
function raw(name, base, W, H) {
  const rs = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rs * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = A.ss[A.VRAM + base + y * (W >> 1) + (x >> 1)];
    const n = ((x & 1) ? (b >> 4) : (b & 0xF)) & 0xF;
    const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(20 + n * 14);
    const o = 54 + (H - 1 - y) * rs + x * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
  fs.writeFileSync('_work/' + name + '.bmp', bmp);
  console.log(name);
}
raw('chararea1', 0x50000, 128, 256);
raw('chararea2', 0x51000, 128, 256);
