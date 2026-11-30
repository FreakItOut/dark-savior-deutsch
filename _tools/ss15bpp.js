// ss15bpp.js — Die CM=5 (15bpp-RGB) Sprites: das Weiss = 0x7FFF -> das BMP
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
  return { ss, V1D: V1.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];

const sprites = [];
let addr = 0;
for (let n = 0; n < 400 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) {
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    const cm = (pmod >> 3) & 7;
    if (cm === 5) {
      const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
      sprites.push({ addr, tex: srca * 8, w, h });
    }
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
console.log('Die 15bpp-Sprites: ' + sprites.length);
const uniq = {};
for (const g of sprites) { if (!uniq[g.tex]) uniq[g.tex] = g; }
const list = Object.values(uniq).slice(0, 40);
console.log(list.map(g => '0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h).join(', '));

const SCALE = 1, CW = 48, CH = 48;
const imgW = Math.max(1, list.length) * CW, imgH = CH;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);
list.forEach((g, gi) => {
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const o = VRAM + g.tex + y * g.w * 2 + x * 2;
    const v = rdBE(g.tex + y * g.w * 2 + x * 2);
    let r = 255, gg = 255, bl = 255;
    if (v & 0x8000) { r = ((v >> 10) & 31) * 8; gg = ((v >> 5) & 31) * 8; bl = (v & 31) * 8; }
    else { r = gg = bl = 20; } // transparent = dunkel
    const d = 54 + (imgH - 1 - y) * rowSize + (gi * CW + x) * 3;
    bmp[d] = Math.min(255, bl); bmp[d + 1] = Math.min(255, gg); bmp[d + 2] = Math.min(255, r);
  }
});
fs.writeFileSync('_work/rgb15.bmp', bmp);
console.log('_work/rgb15.bmp: ' + imgW + 'x' + imgH);
