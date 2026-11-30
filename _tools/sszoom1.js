// sszoom1.js — Der Zoom auf die erste Wort-Struktur der Textur: x 0-200, alle Werte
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
const BASE = 0x51400;
// 352-px-Breite (die vorherige Struktur), x 0-176, 28 Zeilen, alle 16 Werte
const CH = ['.', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', ' '];
for (let y = 0; y < 28; y++) {
  let line = '';
  for (let x = 0; x < 176; x++) {
    const b = A.ss[A.V1VRAM + BASE + y * 176 + (x >> 1)];
    line += CH[(x & 1) ? (b & 0xF) : (b >> 4)];
  }
  console.log(line);
}
