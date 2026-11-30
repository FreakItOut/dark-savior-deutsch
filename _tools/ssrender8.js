// ssrender8.js — Der 8bpp-Render der Treffer-Region VDP2-VRAM 0x60C00+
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

// 8bpp, 704 px breit, die Zeilen 0-50 ab 0x60000 (der Cluster @0x60C28 = die Zeile ~12)
console.log('=== VDP2-VRAM 0x60000+, 8bpp 704 px, die Zeilen 0-49 (0-2=#, 3-5=+) ===');
for (let y = 0; y < 50; y++) {
  let line = '';
  for (let x = 0; x < 704; x++) {
    const b = A.ss[A.VRAM + 0x60000 + y * 704 + x];
    line += b <= 2 ? '#' : b <= 5 ? '+' : ' ';
  }
  console.log(line);
}
