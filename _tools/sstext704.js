// sstext704.js — Die Textur als 704x28: alle Werteklassen (F=. 9=o 1-7=# 8/A-E=x 0=Leer)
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
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0x51400;

function ch(n) {
  if (n === 0) return ' ';
  if (n >= 1 && n <= 7) return '#';
  if (n === 9) return 'o';
  if (n === 0xf) return '.';
  return 'x'; // 8, A-E
}
console.log('=== State _002: 704 px x 28 Zeilen ===');
for (let y = 0; y < 28; y++) {
  let line = '';
  for (let x = 0; x < 704; x++) {
    const o = A.V1VRAM + BASE + y * 352 + (x >> 1);
    const b = A.ss[o];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    line += ch(n);
  }
  console.log(line);
}
