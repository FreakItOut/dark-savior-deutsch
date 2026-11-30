// ssglyphpix.js — Der echte Filter: die TEXTUR-Pixel selbst muessen weiss sein!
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, V1D: V1.data, CRAM: V2.data + 0x124 + 0x80000, V2R: V2.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];
const cram = i => { const v = A.ss[A.CRAM + (i & 0xFFF) * 2] | (A.ss[A.CRAM + (i & 0xFFF) * 2 + 1] << 8); return [(v >> 10) & 31, (v >> 5) & 31, v & 31]; };
const cramOff = ((A.ss[A.V2R + 0x26] | (A.ss[A.V2R + 0x27] << 8)) & 0x70) << 4;
function lutColor(colr, dot) { const t = rdBE(colr * 8 + dot * 2); if (t & 0x8000) return [(t >> 10) & 31, (t >> 5) & 31, t & 31]; return cram(t + cramOff); }
const isWhite = c => c[0] >= 24 && c[1] >= 24 && c[2] >= 24;

const cands = [];
let addr = 0;
for (let n = 0; n < 400 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) {
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    const cm = (pmod >> 3) & 7;
    const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
    if (cm === 1 && w >= 8 && h >= 8 && w <= 128 && h <= 128) {
      // Die Textur-Pixel zaehlen
      let wc = 0, tot = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const b = A.ss[VRAM + srca * 8 + y * (w >> 1) + (x >> 1)];
        const d = (x & 1) ? (b & 0xF) : (b >> 4);
        if (isWhite(lutColor(colr, d))) wc++;
        tot++;
      }
      const frac = wc / tot;
      if (frac >= 0.02 && frac <= 0.45) cands.push({ addr, tex: srca * 8, w, h, colr, frac, wc });
    }
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
const uniq = {};
for (const g of cands) if (!uniq[g.tex + '/' + g.colr]) uniq[g.tex + '/' + g.colr] = g;
const list = Object.values(uniq).slice(0, 30);
console.log('Die Pixel-Weiss-Kandidaten: ' + cands.length + ', einzigartig: ' + Object.keys(uniq).length);
for (const g of list.slice(0, 12)) console.log('  0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h + ' C' + g.colr.toString(16) + ' weiss=' + (g.frac * 100).toFixed(1) + '%');

const CW = 64, CH = 64, SCALE = 2;
const imgW = Math.max(1, list.length) * CW * SCALE, imgH = CH * SCALE;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);
list.forEach((g, gi) => {
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const b = A.ss[VRAM + g.tex + y * (g.w >> 1) + (x >> 1)];
    const d = (x & 1) ? (b & 0xF) : (b >> 4);
    const c = lutColor(g.colr, d);
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const o = 54 + (imgH - 1 - (y * SCALE + sy)) * rowSize + ((gi * CW + x) * SCALE + sx) * 3;
      bmp[o] = Math.min(255, c[2] * 8); bmp[o + 1] = Math.min(255, c[1] * 8); bmp[o + 2] = Math.min(255, c[0] * 8);
    }
  }
});
fs.writeFileSync('_work/gp.bmp', bmp);
console.log('_work/gp.bmp: ' + imgW + 'x' + imgH);
