// sschain.js — Die VDP1-Command-Kette ab COPR=0x4C00: die Box- und Text-Sprites!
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
const V = A.V1VRAM;
const rd16 = o => A.ss[V + o] | (A.ss[V + o + 1] << 8);

let addr = 0x4C00;
for (let n = 0; n < 40; n++) {
  const ctrl = rd16(addr), pmod = rd16(addr + 4), colr = rd16(addr + 8);
  const srca = rd16(addr + 0xA), size = rd16(addr + 0xC);
  const link = rd16(addr + 2);
  const cmdType = (ctrl >> 1) & 7;
  const type = ['Sprite', 'Scaled', 'Distort', 'Distort', 'Polygon', 'Polyline', 'Line', '?'][cmdType];
  const w1 = ((size & 0x1F) + 1) * 8, h1 = ((size >> 8) & 0xFF) + 1;
  console.log('CMD@0x' + addr.toString(16).padStart(4, '0') + ' ctrl=0x' + ctrl.toString(16).padStart(4, '0') +
    ' [' + type + '] PMOD=0x' + pmod.toString(16).padStart(4, '0') + ' COLR=0x' + colr.toString(16).padStart(4, '0') +
    ' SRCA=0x' + (srca * 8).toString(16).padStart(5, '0') + ' SIZE=' + w1 + 'x' + h1 + ' link=0x' + link.toString(16));
  if (link !== 0 && link < 0x80000) { addr = link; continue; }
  addr += 0x20;
}
