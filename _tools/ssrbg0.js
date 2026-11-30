// ssrbg0.js — Die RBG0-Bitmap @0x40000 als 4bpp rendern: der Raum + der Text?
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;
const CRAM = 0x247cfa;
function pal(i) {
  const v = ss[CRAM + i * 2] | (ss[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}
// Das 4bpp: die CRAM-Bank = die Palette-Bits?? Zuerst: die Bank 0 = CRAM[0..15]
const W = 512; // 256 B/row
const rows = 256;
const bmp = Buffer.alloc(54 + W * 3 * rows);
bmp.write('BM', 0);
bmp.writeUInt32LE(bmp.length, 2);
bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14);
bmp.writeInt32LE(W, 18);
bmp.writeInt32LE(rows, 22);
bmp.writeUInt16LE(1, 26);
bmp.writeUInt16LE(24, 28);
bmp.writeUInt32LE(W * 3 * rows, 34);
for (let y = 0; y < rows; y++) {
  for (let x = 0; x < W; x++) {
    const b = ss[VRAM + 0x40000 + y * (W / 2) + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    const p = nib === 0 ? [0, 0, 0] : pal(nib);
    const dst = 54 + ((rows - 1 - y) * W + x) * 3;
    bmp[dst] = p[2]; bmp[dst + 1] = p[1]; bmp[dst + 2] = p[0];
  }
}
fs.writeFileSync('_work/rbg0.bmp', bmp);
console.log('Die RBG0-Bitmap gerendert (512x256)');

// Die Weiß-Dichte-Karte: die Zeilen mit den vielen Farbe-0-Nibbles
console.log('\nDie Farbe-0-Dichte pro Zeile (die Top-15):');
const dens = [];
for (let y = 0; y < Math.floor(0x40000 / (W / 2)); y++) {
  let c0 = 0, tot = 0;
  for (let x = 0; x < W / 2; x++) {
    const b = ss[VRAM + 0x40000 + y * (W / 2) + x];
    c0 += (b >> 4 === 0 ? 1 : 0) + ((b & 0xF) === 0 ? 1 : 0);
    tot += 2;
  }
  dens.push({ y, r: c0 / tot });
}
dens.sort((a, b) => a.r - b.r);
for (const d of dens.slice(0, 15)) console.log('  Die Zeile ' + d.y + ': ' + (d.r * 100).toFixed(1) + '% Farbe-0');
