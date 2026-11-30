// ssfindwhite2.js — Die partiellen 0-Konzentrationen (der weisse Text = die Werte 0-5!)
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
  const V1 = blocks.find(b => b.tag === 'VDP1');
  const O = blocks.find(b => b.tag === 'OTHR');
  return {
    ss,
    VRAM: V2.data + 0x124, V1VRAM: V1.data + 0x32,
    WH: O.data + 0x10000, WL: O.data + 0x110000,
  };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Die 0-Nibble-Dichte pro 0x200-Block, nur die partiellen (20-500)
function scan(name, base, len) {
  console.log('\n=== ' + name + ': die partiellen 0-Blocks (0x200-Fenster) ===');
  const out = [];
  for (let blk = 0; blk < len / 0x200; blk++) {
    let c0 = 0, c05 = 0, tot = 0;
    for (let k = 0; k < 0x200; k++) {
      const b = A.ss[base + blk * 0x200 + k];
      for (const n of [b >> 4, b & 0xF]) {
        tot++;
        if (n === 0) c0++;
        if (n <= 5) c05++;
      }
    }
    if (c0 >= 20 && c0 <= tot - 20) out.push([blk * 0x200, c0, c05]);
  }
  out.sort((a, b) => b[1] - a[1]);
  for (const [o, c, c05] of out.slice(0, 18)) console.log('  0x' + o.toString(16) + ': c0=' + c + ' c0-5=' + c05);
}
scan('VDP2-VRAM', A.VRAM, 0x80000);
scan('VDP1-VRAM', A.V1VRAM, 0x80000);
scan('WRAM-H 0x20000-0x40000', A.WH + 0x20000, 0x20000);
scan('WRAM-L 0xB0000-0xE0000', A.WL + 0xB0000, 0x30000);
