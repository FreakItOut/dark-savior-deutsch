// sscorrecttex.js — Die Vdp1DebugTexture-Logik 1:1: LUT-Eintrag MSB=1 -> RGB, MSB=0 -> CRAM!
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
const cramOff = ((A.ss[A.V2R + 0x26] | (A.ss[A.V2R + 0x27] << 8)) & 0x70) << 4; // CRAOFB

// Die LUT-Farbe exakt wie Vdp1DebugTexture: temp = BE-Word @LUT+dot*2
function lutColor(colr, dot) {
  const temp = rdBE(colr * 8 + dot * 2);
  if (temp & 0x8000) return [(temp >> 10) & 31, (temp >> 5) & 31, temp & 31]; // RGB direkt
  return cram(temp + cramOff); // CRAM!
}

const sprites = [];
let addr = 0;
for (let n = 0; n < 400 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) {
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    if (((pmod >> 3) & 7) === 1) {
      // Weiss-Check mit der KORREKTEN Auflösung:
      let white = 0;
      for (let d = 0; d < 16; d++) { const c = lutColor(colr, d); if (c[0] >= 26 && c[1] >= 26 && c[2] >= 26) white++; }
      if (white >= 1) {
        const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
        sprites.push({ addr, tex: srca * 8, w, h, colr });
      }
    }
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
const uniq = {};
for (const g of sprites) if (!uniq[g.tex + '/' + g.colr]) uniq[g.tex + '/' + g.colr] = g;
const list = Object.values(uniq).slice(0, 24);
console.log('Weiss-LUT-Sprites: ' + sprites.length + ', einzigartig: ' + Object.keys(uniq).length + ' -> ' + list.length);

const CW = 48, CH = 48, SCALE = 2;
const imgW = Math.max(1, list.length) * CW * SCALE, imgH = CH * SCALE;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);
list.forEach((g, gi) => {
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const b = A.ss[VRAM + g.tex + y * (g.w >> 1) + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    const [r, gg, bl] = lutColor(g.colr, n);
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const o = 54 + (imgH - 1 - (y * SCALE + sy)) * rowSize + ((gi * CW + x) * SCALE + sx) * 3;
      bmp[o] = Math.min(255, bl * 8); bmp[o + 1] = Math.min(255, gg * 8); bmp[o + 2] = Math.min(255, r * 8);
    }
  }
});
fs.writeFileSync('_work/ctx.bmp', bmp);
console.log('_work/ctx.bmp: ' + imgW + 'x' + imgH + ' | ' + list.map(g => '0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h + ' C' + g.colr.toString(16)).join(', '));
