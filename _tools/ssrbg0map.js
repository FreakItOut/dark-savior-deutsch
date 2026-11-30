// ssrbg0map.js — Die RBG0-Map @0x40000: der Text als Tile-Strip?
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
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

// Die Map-Dump @0x40000 (64 breit): die Zeilen 14-34, A und B verglichen
console.log('=== Die RBG0-Map @0x40000: die Zeilen 14-34 (A | der Diff-Marker) ===');
for (let r = 14; r < 34; r++) {
  let line = '', mark = '';
  let any = false;
  for (let c = 0; c < 64; c++) {
    const o = A.VRAM + 0x40000 + (r * 64 + c) * 2;
    const oa = A.ss[o] | (A.ss[o + 1] << 8);
    const ob = B.ss[o] | (B.ss[o + 1] << 8);
    const ch = oa & 0xFFF;
    if (ch) any = true;
    line += ch ? ch.toString(16).padStart(4, '0') + ' ' : ' . . ';
    mark += oa === ob ? '.' : '#';
  }
  if (any) console.log('r' + r.toString().padStart(2) + ': ' + line + '  ' + mark);
}
