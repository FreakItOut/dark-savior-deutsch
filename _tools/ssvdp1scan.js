// ssvdp1scan.js — VDP1: alle gueltigen Draw-Commands finden -> die Textur-Adressen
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
  return { ss, V1VRAM: V1.data + 0x32, V1REG: V1.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
const rd16 = o => A.ss[V + o] | (A.ss[V + o + 1] << 8);

// Die VDP1-Regs (EDSR/LOPR/COPR/MODR)
console.log('EDSR=0x' + rd16(0).toString(16) + ' LOPR=0x' + rd16(2).toString(16) + ' COPR=0x' + rd16(4).toString(16) + ' MODR=0x' + rd16(6).toString(16));

// Der Command-Scan: die Draw-Commands (CMDCTRL D15=0), die plausible SRCA/SIZE
const seen = {};
for (let o = 0; o + 0x20 <= 0x80000; o += 2) {
  const ctrl = rd16(o);
  if (ctrl & 0x8000) continue; // nur die Draw-Commands
  const srca = rd16(o + 0xA), size = rd16(o + 0xC);
  const w = ((size & 0x1F) + 1) * 8; // die Breite in Pixeln (die 32-px-Einheiten)
  const h = ((size >> 8) & 0xFF) + 1;
  const bytes = srca * 8;
  if (bytes + w * h > 0x80000 || w < 8 || h < 8 || w > 1024 || h > 512) continue;
  if (srca === 0) continue;
  const pmod = rd16(o + 4);
  const key = srca + '/' + size;
  if (!seen[key]) { seen[key] = { o, srca, size, w, h, pmod, colr: rd16(o + 8) }; }
}
const list = Object.values(seen);
console.log('Die SRCA-Kandidaten: ' + list.length);
for (const c of list.slice(0, 40)) {
  console.log('CMD@0x' + c.o.toString(16) + ' SRCA=0x' + (c.srca * 8).toString(16) + ' size=' + c.w + 'x' + c.h + ' PMOD=0x' + c.pmod.toString(16) + ' COLR=0x' + c.colr.toString(16));
}
