// ssmapfix.js — Die KORREKTE NBG0-Map @0x3C000 (MPABN0-Feld = 0x1E!)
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
const rdBE = o => (A.ss[A.VRAM + o] << 8) | A.ss[A.VRAM + o + 1];

// Die Maps: NBG0 @0x3C000 (0x1E*0x2000), NBG1 @0x3E000 (0x1F*0x2000)
for (const [name, base] of [['NBG0 @0x3C000', 0x3C000], ['NBG1 @0x3E000', 0x3E000]]) {
  console.log('\n=== ' + name + ': die Zeilen mit Nicht-Null (64 Zellen) ===');
  for (let r = 0; r < 40; r++) {
    let line = '', any = false;
    for (let c = 0; c < 64; c++) {
      const n = rdBE(base + (r * 64 + c) * 2);
      if (n) any = true;
      line += n ? ((n & 0xFFF).toString(16).padStart(3, '0') + (n >> 12 ? "'" : ' ')) : ' .  ';
    }
    if (any) console.log('r' + String(r).padStart(2) + ': ' + line);
  }
}
