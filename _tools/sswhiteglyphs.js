// sswhiteglyphs.js — Die Text-Glyphen: die Commands mit Weiss in der LUT -> das BMP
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

// Die Liste wandern, die Sprites mit Weiss in der LUT sammeln
const glyphs = [];
let addr = 0;
for (let n = 0; n < 300 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) { // die Sprites
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    const cm = (pmod >> 3) & 7;
    if (cm === 1) { // die 4bpp-LUT
      let white = 0;
      const cols = [];
      for (let i = 0; i < 16; i++) {
        const v = rdBE(colr * 8 + i * 2);
        const r = (v >> 10) & 0x1F, g = (v >> 5) & 0x1F, b = v & 0x1F;
        cols.push([r, g, b]);
        if (r >= 24 && g >= 24 && b >= 24) white++;
      }
      if (white >= 2) {
        const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
        glyphs.push({ addr, tex: srca * 8, w, h, colr, cols });
      }
    }
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
console.log('Die Weiss-LUT-Glyphen: ' + glyphs.length);
const uniq = {};
for (const g of glyphs) { const k = g.tex + '/' + g.colr; if (!uniq[k]) uniq[k] = g; }
const list = Object.values(uniq).slice(0, 24);
console.log('Die einzigartigen: ' + list.length + ' -> ' + list.map(g => '0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h).join(', '));

// Das BMP: die Glyphen nebeneinander (die LUT-Farben, das Weiss = der Hintergrund hell)
const SCALE = 2, CW = 24, CH = 48;
const imgW = list.length * CW * SCALE, imgH = CH * SCALE;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);
list.forEach((g, gi) => {
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const b = A.ss[VRAM + g.tex + y * (g.w >> 1) + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    let [r, gg, bl] = g.cols[n] || [0, 0, 0];
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const o = 54 + (imgH - 1 - (y * SCALE + sy)) * rowSize + ((gi * CW + x) * SCALE + sx) * 3;
      bmp[o] = bl; bmp[o + 1] = gg; bmp[o + 2] = r;
    }
  }
});
fs.writeFileSync('_work/whiteglyphs.bmp', bmp);
console.log('_work/whiteglyphs.bmp: ' + imgW + 'x' + imgH);
