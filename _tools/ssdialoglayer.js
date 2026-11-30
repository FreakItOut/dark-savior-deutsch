// ssdialoglayer.js — Die Dialog-Layer (VDP2 0x65668) mit CRAM-Farben = DER TEXT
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, VRAM: V2.data + 0x124, CRAM: V2.data + 0x124 + 0x80000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
function cram(i) { const v = A.ss[A.CRAM + (i & 0xFFF) * 2] | (A.ss[A.CRAM + (i & 0xFFF) * 2 + 1] << 8); return [(v >> 10) & 31, (v >> 5) & 31, v & 31]; }
// Der Bereich 0x65668-0x665CF: als 4bpp, Breite 352 px (176 B)
const ST = 0x65600, ROWS = 32, W = 352, BPR = 176;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * ROWS);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * ROWS, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(ROWS, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * ROWS, 34);
for (let y = 0; y < ROWS; y++) for (let x = 0; x < W; x++) {
  const b = A.ss[A.VRAM + ST + y * BPR + (x >> 1)];
  const n = ((x & 1) ? (b >> 4) : (b & 0xF)) & 0xF;
  const c = cram(n);
  const o = 54 + (ROWS - 1 - y) * rs + x * 3;
  bmp[o] = Math.min(255, c[2] * 8); bmp[o + 1] = Math.min(255, c[1] * 8); bmp[o + 2] = Math.min(255, c[0] * 8);
}
fs.writeFileSync('_work/dialoglayer.bmp', bmp);
console.log('dialoglayer.bmp (' + W + 'x' + ROWS + ')');
// Auch die CRAM-Werte 0-15 ausgeben
console.log('CRAM[0..15]: ' + Array.from({ length: 16 }, (_, i) => i + ':' + cram(i).join(',')).join(' '));
