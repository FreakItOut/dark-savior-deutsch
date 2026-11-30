// ssglyphsheet.js — Die kleinen Sprite-Texturen (<=32px) als Kontaktbogen = DIE GLYPHEN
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
  return { ss, V1D: V1.data, CRAM: V2.data + 0x124 + 0x80000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];
const cram = i => { const v = A.ss[A.CRAM + (i & 0xFFF) * 2] | (A.ss[A.CRAM + (i & 0xFFF) * 2 + 1] << 8); return [(v >> 10) & 31, (v >> 5) & 31, v & 31]; };

const sprites = [];
let addr = 0;
for (let n = 0; n < 400 && addr <= 0x7FFE0; n++) {
  const command = rdBE(addr);
  if ((command & 0xF000) === 0xF000) break;
  const type = command & 0xF;
  if (type <= 3) {
    const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
    const cm = (pmod >> 3) & 7;
    const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
    if (w >= 8 && w <= 32 && h >= 8 && h <= 32) sprites.push({ tex: srca * 8, w, h, colr, cm });
  }
  const jump = (command & 0x3000) >> 12;
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
const uniq = {};
for (const s of sprites) if (!uniq[s.tex]) uniq[s.tex] = s;
const list = Object.values(uniq).slice(0, 40);
console.log('Die kleinen Sprites: ' + sprites.length + ', einzigartig: ' + Object.keys(uniq).length);

const CW = 32, CH = 32, COLS = 10;
const rows = Math.ceil(list.length / COLS) || 1;
const W = CW * COLS, H = CH * rows;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
list.forEach((g, gi) => {
  const gx = (gi % COLS) * CW, gy = Math.floor(gi / COLS) * CH;
  for (let y = 0; y < Math.min(g.h, CH); y++) for (let x = 0; x < Math.min(g.w, CW); x++) {
    const b = A.ss[VRAM + g.tex + y * (g.w >> 1) + (x >> 1)];
    const d = (x & 1) ? (b & 0xF) : (b >> 4);
    let c;
    if (g.cm === 1) { const t = rdBE(g.colr * 8 + d * 2); c = (t & 0x8000) ? [(t >> 10) & 31, (t >> 5) & 31, t & 31] : cram(t); }
    else c = cram((d | g.colr << 3));
    const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
    bmp[o] = Math.min(255, c[2] * 8); bmp[o + 1] = Math.min(255, c[1] * 8); bmp[o + 2] = Math.min(255, c[0] * 8);
  }
});
fs.writeFileSync('_work/glyphsheet.bmp', bmp);
console.log('_work/glyphsheet.bmp (' + W + 'x' + H + ')');
