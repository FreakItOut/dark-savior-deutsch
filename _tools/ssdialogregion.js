// ssdialogregion.js — Die Dialog-Region @0x7C000+95..135 rendern (die 352 breit)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const CRAM = 0x247cfa;
function pal(i) {
  const v = ss[CRAM + i * 2] | (ss[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}
const W = 352, y0 = 95, y1 = 140;
const H = y1 - y0;
const bmp = Buffer.alloc(54 + W * 3 * H);
bmp.write('BM', 0);
bmp.writeUInt32LE(bmp.length, 2);
bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14);
bmp.writeInt32LE(W, 18);
bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26);
bmp.writeUInt16LE(24, 28);
bmp.writeUInt32LE(W * 3 * H, 34);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const b = ss[VRAM + 0x7C000 + (y0 + y) * 176 + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    const p = nib === 0 ? [255, 0, 255] : pal(nib); // 0 = magenta (die Transparenz!)
    const dst = 54 + ((H - 1 - y) * W + x) * 3;
    bmp[dst] = p[2]; bmp[dst + 1] = p[1]; bmp[dst + 2] = p[0];
  }
}
fs.writeFileSync('_work/dialogregion.bmp', bmp);
console.log('Die Dialog-Region gerendert');

// Die Graustufen-Version (die Werte-intensität!)
const bmp2 = Buffer.alloc(54 + W * 3 * H);
bmp2.write('BM', 0);
bmp2.writeUInt32LE(bmp2.length, 2);
bmp2.writeUInt32LE(54, 10);
bmp2.writeUInt32LE(40, 14);
bmp2.writeInt32LE(W, 18);
bmp2.writeInt32LE(H, 22);
bmp2.writeUInt16LE(1, 26);
bmp2.writeUInt16LE(24, 28);
bmp2.writeUInt32LE(W * 3 * H, 34);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const b = ss[VRAM + 0x7C000 + (y0 + y) * 176 + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    const v = nib === 0 ? 255 : Math.max(0, 255 - nib * 17);
    const dst = 54 + ((H - 1 - y) * W + x) * 3;
    bmp2[dst] = v; bmp2[dst + 1] = v; bmp2[dst + 2] = v;
  }
}
fs.writeFileSync('_work/dialogregion_gray.bmp', bmp2);
console.log('Die Graustufen-Version');
