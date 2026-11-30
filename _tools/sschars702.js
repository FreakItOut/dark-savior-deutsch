// sschars702.js — Die Box-Zeichen 0x702 @0xE040 und 0xF02 @0x7E040 als 16x16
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
function nibCh(n) { return n === 0 ? '#' : n <= 2 ? '+' : n === 0xf ? ' ' : n <= 6 ? '-' : '?'; }

// Der 16x16-Char: die 4 Tiles 8x8 = [TL, TR, BL, BR] (c, c+1, c+8, c+9?? probiere beide)
function renderChar(base, label, order) {
  console.log('\n=== ' + label + ' (' + order + ') ===');
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (let half = 0; half < 2; half++) {
      const ty = order === 'spalte' ? half : (y < 8 ? 0 : 2);
      const tx = order === 'spalte' ? (y < 8 ? 0 : 2) : half;
      const tile = base + (ty + tx) * 32;
      const yy = y % 8;
      for (let x = 0; x < 8; x++) {
        const b = A.ss[A.VRAM + tile + yy * 4 + (x >> 1)];
        const n = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nibCh(n);
      }
    }
    console.log(line);
  }
}
renderChar(0xE040, 'Der Char 0x702 @0xE040', 'zeile');
renderChar(0xE040, 'Der Char 0x702 @0xE040', 'spalte');
renderChar(0x7E040, 'Der Char 0xF02 @0x7E040', 'zeile');
renderChar(0x7E040, 'Der Char 0xF02 @0x7E040', 'spalte');
