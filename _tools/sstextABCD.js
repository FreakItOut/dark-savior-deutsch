// sstextABCD.js — Die Textur mit der INVERTIERTEN Tinte: A-D = '#' (der weisse Text!)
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
function ch(n) {
  if (n >= 10 && n <= 13) return '#'; // A-D = der weisse Text
  if (n >= 1 && n <= 9) return ' ';   // die dunkle Box
  if (n === 0) return ' ';            // ??
  return '+'; // E, F
}
console.log('=== State _002: 352 px x 28, Ink = A-D ===');
for (let y = 0; y < 28; y++) {
  let line = '';
  for (let x = 0; x < 352; x++) {
    const b = A.ss[A.V1VRAM + BASE + y * 176 + (x >> 1)];
    line += ch((x & 1) ? (b & 0xF) : (b >> 4));
  }
  console.log(line);
}
