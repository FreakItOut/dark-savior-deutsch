// sslines.js — Die 4 großen Sprite-Texturen = die Dialogzeilen?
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
const s14 = v => (v & 0x2000) ? v - 0x4000 : v;

// Die Kandidaten-Commands (aus der Liste): @0x20, @0x60, @0x80, @0xa0, @0xc0, @0xe0, @0x100
const ADDRS = [0x20, 0x40, 0x60, 0x80, 0xa0, 0xc0, 0xe0, 0x100];
console.log('=== Die großen Sprite-Commands (die vollen Felder) ===');
for (const a of ADDRS) {
  const ctrl = rdBE(a), pmod = rdBE(a + 4), colr = rdBE(a + 6), srca = rdBE(a + 8), size = rdBE(a + 0xA);
  const xa = rdBE(a + 0xC), ya = rdBE(a + 0xE), xb = rdBE(a + 0x10), yb = rdBE(a + 0x12);
  const xc = rdBE(a + 0x14), yc = rdBE(a + 0x16);
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  console.log('@0x' + a.toString(16) + ': ctrl=0x' + ctrl.toString(16) + ' TEX=0x' + (srca * 8).toString(16) + ' ' + w + 'x' + h +
    ' COLR=0x' + colr.toString(16) + ' A=(' + s14(xa) + ',' + s14(ya) + ') B=(' + s14(xb) + ',' + s14(yb) + ') C=(' + s14(xc) + ',' + s14(yc) + ')');
}
// Render: die Texturen als BMP (LUT-Farben)
function rend(name, tex, w, h, colr) {
  const rs = Math.ceil(w * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rs * h);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * h, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(w, 18); bmp.writeInt32LE(h, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * h, 34);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = A.ss[VRAM + tex + y * (w >> 1) + (x >> 1)];
    const d = (x & 1) ? (b & 0xF) : (b >> 4);
    let c;
    const t = rdBE(colr * 8 + d * 2);
    c = (t & 0x8000) ? [(t >> 10) & 31, (t >> 5) & 31, t & 31] : cram(t);
    const o = 54 + (h - 1 - y) * rs + x * 3;
    bmp[o] = Math.min(255, c[2] * 8); bmp[o + 1] = Math.min(255, c[1] * 8); bmp[o + 2] = Math.min(255, c[0] * 8);
  }
  fs.writeFileSync('_work/' + name + '.bmp', bmp);
  console.log(name + ' (' + w + 'x' + h + ')');
}
rend('line1', 0x4bd40, 40, 84, 0xf208);
rend('line2', 0x4cf20, 48, 83, 0xf210);
rend('line3', 0x4d8c0, 48, 74, 0xf214);
rend('line4', 0x4e180, 40, 83, 0xf218);
