// ssscreen.js — Der Screen: das NBG0-Bitmap @0x7C000 als 352x240 4bpp rendern!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const CRAM = 0x247cfa; // die CRAM = die VRAM+0x80000+0x124

function pal(i) {
  const v = ss[CRAM + i * 2] | (ss[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}

const W = 352, H = 240;
const BPR = W / 2; // die 176 B/row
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
    const b = ss[VRAM + 0x7C000 + y * BPR + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    const p = nib === 0 ? [0, 0, 0] : pal(nib);
    const dst = 54 + ((H - 1 - y) * W + x) * 3;
    bmp[dst] = p[2]; bmp[dst + 1] = p[1]; bmp[dst + 2] = p[0];
  }
}
fs.writeFileSync('_work/ss_screen.bmp', bmp);
console.log('Der Screen: _work/ss_screen.bmp (352x240)');

// Auch die @0x7C000-0xA500-Region: die ASCII-Statistik der Nibbles
// (die Text-Pixel = die hohe Palette# (das weiß!))
const cnt = new Array(16).fill(0);
for (let k = 0; k < 0xA500; k++) {
  cnt[ss[VRAM + 0x7C000 + k] >> 4]++;
  cnt[ss[VRAM + 0x7C000 + k] & 0xF]++;
}
console.log('Die Nibble-Verteilung: ' + cnt.map((c, i) => i + ':' + c).join(' '));
