// ssbrute.js — Alle 0x20-Adressen: kleine Texturen (8-24 x 8-32) mit weissen Pixeln = DIE GLYPHEN!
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

const hits = [];
for (let o = 0; o + 0x20 <= 0x80000; o += 0x20) {
  const ctrl = rdBE(o);
  if ((ctrl & 0xF000) === 0xF000) continue;
  if ((ctrl & 0xF) > 3) continue;
  const pmod = rdBE(o + 4), colr = rdBE(o + 6), srca = rdBE(o + 8), size = rdBE(o + 0xA);
  const cm = (pmod >> 3) & 7;
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  if (w < 8 || w > 24 || h < 8 || h > 32) continue;
  if (srca === 0 || srca * 8 + 0x400 > 0x80000) continue;
  if (cm > 5) continue;
  // Die Textur auf Weiss pruefen (4bpp-LUT oder Bank → CRAM-Rampe)
  let wc = 0, tot = 0, ok = true;
  for (let y = 0; y < h && ok; y++) for (let x = 0; x < w; x++) {
    const b = A.ss[VRAM + srca * 8 + y * (w >> 1) + (x >> 1)];
    const d = (x & 1) ? (b & 0xF) : (b >> 4);
    let c;
    if (cm === 1) c = lutColor(colr, d);
    else if (cm === 0) c = cram((d | colr) + cramOff);
    else { ok = false; break; }
    if (isWhite(c)) wc++;
    tot++;
  }
  if (!ok || tot === 0) continue;
  const frac = wc / tot;
  if (frac >= 0.03 && frac <= 0.50) hits.push({ o, tex: srca * 8, w, h, colr, cm, frac });
}
console.log('Die Glyph-Kandidaten: ' + hits.length);
for (const g of hits.slice(0, 15)) console.log('  CMD@0x' + g.o.toString(16) + ' TEX=0x' + g.tex.toString(16) + ' ' + g.w + 'x' + g.h + ' C' + g.colr.toString(16) + ' CM' + g.cm + ' weiss=' + (g.frac * 100).toFixed(0) + '%');

const list = hits.slice(0, 40);
const CW = 24, CH = 32, SCALE = 3;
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
    const c = g.cm === 1 ? lutColor(g.colr, d) : cram((d | g.colr) + cramOff);
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const o = 54 + (imgH - 1 - (y * SCALE + sy)) * rowSize + ((gi * CW + x) * SCALE + sx) * 3;
      bmp[o] = Math.min(255, c[2] * 8); bmp[o + 1] = Math.min(255, c[1] * 8); bmp[o + 2] = Math.min(255, c[0] * 8);
    }
  }
});
fs.writeFileSync('_work/brute.bmp', bmp);
console.log('_work/brute.bmp: ' + imgW + 'x' + imgH);
