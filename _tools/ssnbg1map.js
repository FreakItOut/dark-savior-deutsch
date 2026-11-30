// ssnbg1map.js — DIE NBG1-MAP @0x7E000: der Text als 16x16-Zellen!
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
const MAP = 0x7E000;

// Die Map-Dump: die Zeilen 0-40, die char#s (nur die Nicht-Null)
console.log('=== Die NBG1-Map @0x7E000 (die char#s, 64 Zellen breit) ===');
for (let r = 0; r < 40; r++) {
  let line = '';
  let any = false;
  for (let c = 0; c < 64; c++) {
    const o = A.VRAM + MAP + (r * 64 + c) * 2;
    const name = A.ss[o] | (A.ss[o + 1] << 8);
    const ch = name & 0xFFF;
    if (ch) any = true;
    line += ch ? ch.toString(16).padStart(4, '0') + ' ' : ' . . ';
  }
  if (any) console.log('r' + r.toString().padStart(2) + ': ' + line);
}
