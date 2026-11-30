// ssfinalglyphs.js — CM=0 + die CRAM-Bank 0-2F = DIE TEXT-GLYPHEN -> das BMP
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

const glyphs = [];
let addr = 0;
for (let n = 0; n < 400 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) {
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    const cm = (pmod >> 3) & 7;
    if (cm === 0 && (colr << 3) < 0x30) { // die 4bpp-Bank, die CRAM-Rampe 0-2F!
      const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
      glyphs.push({ addr, tex: srca * 8, w, h, colr, cmd: command });
    }
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
console.log('Die Text-Glyph-Commands: ' + glyphs.length);
const uniq = {};
for (const g of glyphs) { const k = g.tex; if (!uniq[k]) uniq[k] = g; }
const list = Object.values(uniq).slice(0, 30);
console.log('Die Texturen: ' + list.map(g => '0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h + '(C' + g.colr.toString(16) + ')').join(', '));

const SCALE = 2, CW = 16, CH = 24;
const imgW = Math.max(1, list.length) * CW * SCALE, imgH = CH * SCALE;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);
// Die CRAM-Farben (die Rampe: 0 = weiss!)
const cram = 0x247cfa;
function cr(i) { const v = A.ss[cram + (i & 0xFFF) * 2] | (A.ss[cram + (i & 0xFFF) * 2 + 1] << 8); return [((v >> 10) & 31) * 8, ((v >> 5) & 31) * 8, (v & 31) * 8]; }
list.forEach((g, gi) => {
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const b = A.ss[VRAM + g.tex + y * (g.w >> 1) + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    const [r, gg, bl] = cr((n | g.colr) << 3);
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const o = 54 + (imgH - 1 - (y * SCALE + sy)) * rowSize + ((gi * CW + x) * SCALE + sx) * 3;
      bmp[o] = bl; bmp[o + 1] = gg; bmp[o + 2] = r;
    }
  }
});
fs.writeFileSync('_work/finalglyphs.bmp', bmp);
console.log('_work/finalglyphs.bmp: ' + imgW + 'x' + imgH);
