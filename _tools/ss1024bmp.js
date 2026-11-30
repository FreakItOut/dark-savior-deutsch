// ss1024bmp.js — Das Quartier 0x60000 als 1024x256 4bpp: der Hi-Res-Bitmap mit dem Text!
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
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const BASE = 0x60000;

// 1/2-Skala: 512x128 (jeder 2. Pixel), die Werte 0 = '#', 1-2 = '+', 3-5 = '-', sonst ' '
console.log('=== 0x60000 als 1024x256 4bpp, 1/2-Skala ===');
for (let y = 0; y < 256; y += 2) {
  let line = '';
  for (let x = 0; x < 1024; x += 2) {
    let best = 15;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const b = A.ss[A.VRAM + BASE + (y + dy) * 512 + ((x + dx) >> 1)];
      const n = ((x + dx) & 1) ? (b & 0xF) : (b >> 4);
      if (n < best) best = n;
    }
    line += best === 0 ? '#' : best <= 2 ? '+' : best <= 5 ? '-' : ' ';
  }
  console.log(line);
}
