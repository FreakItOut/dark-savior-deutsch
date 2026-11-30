// ssframe2.js — Das VDP1-FB mit dem KORREKTEN Offset (regs = 0x32 B) rendern!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VDP1 = 0x107b96;
const FB = VDP1 + 0x32 + 0x80000; // die regs (50 B) + die VRAM (512 KB) = 0x187BC8
console.log('Die FB-Basis: 0x' + FB.toString(16));

// Die FB-Statistik: die sichtbaren Pixel
let nz = 0;
for (let k = 0; k < 0x40000; k += 2) {
  const v = ss[FB + k] | (ss[FB + k + 1] << 8);
  if (v & 0x8000) nz++;
}
console.log('Die sichtbaren Pixel: ' + nz + ' / 131072');

// Das BMP: 512x256, RGB555
const W = 512, H = 256;
const rowSize = W * 3;
const dataSize = rowSize * H;
const b = Buffer.alloc(54 + dataSize);
b.write('BM', 0);
b.writeUInt32LE(54 + dataSize, 2);
b.writeUInt32LE(54, 10);
b.writeUInt32LE(40, 14);
b.writeInt32LE(W, 18);
b.writeInt32LE(H, 22);
b.writeUInt16LE(1, 26);
b.writeUInt16LE(24, 28);
b.writeUInt32LE(dataSize, 34);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const o = FB + ((H - 1 - y) * W + x) * 2;
    const v = ss[o] | (ss[o + 1] << 8);
    const dst = 54 + y * rowSize + x * 3;
    if ((v & 0x8000) === 0) { b[dst] = 30; b[dst + 1] = 0; b[dst + 2] = 40; continue; } // transparent = dunkelviolett
    b[dst] = (v & 0x1F) * 8;
    b[dst + 1] = ((v >> 5) & 0x1F) * 8;
    b[dst + 2] = ((v >> 10) & 0x1F) * 8;
  }
}
fs.writeFileSync('_work/ss_fb2.bmp', b);
console.log('Das FB gerendert: _work/ss_fb2.bmp');

// Auch die VRAM-Kommando-Tabelle mit dem korrekten Offset prüfen
const VRAM1 = VDP1 + 0x32;
let h = '', a = '';
for (let k = VRAM1; k < VRAM1 + 48; k++) {
  h += ss[k].toString(16).padStart(2, '0') + ' ';
  a += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
}
console.log('Die VRAM @0x' + VRAM1.toString(16) + ': ' + h + '\n  ' + a);
