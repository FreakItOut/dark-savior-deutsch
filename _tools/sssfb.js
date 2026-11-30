// sssfb.js — Der VDP1-Frame-Buffer: 512x256 16bpp — der fertige Dialog!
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
  return { ss, FB: V1.data + 0x32 + 0x80000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// 1) Die Helligkeits-Map: 32x16 Zellen à 16x16 px
console.log('=== Die FB-Helligkeits-Map (32x16 Zellen, 0=dunkel..9=hell) ===');
for (let cy = 0; cy < 16; cy++) {
  let line = '';
  for (let cx = 0; cx < 32; cx++) {
    let sum = 0, n = 0, bright = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const o = A.FB + ((cy * 16 + y) * 512 + cx * 16 + x) * 2;
      const v = A.ss[o] | (A.ss[o + 1] << 8);
      const r = (v >> 10) & 0x1F, g = (v >> 5) & 0x1F, b = v & 0x1F;
      const lum = (r + g + b) / 3;
      sum += lum; n++;
      if (r >= 24 && g >= 24 && b >= 24) bright++;
    }
    const avg = sum / n;
    line += avg < 2 ? '.' : avg < 6 ? '1' : avg < 12 ? '2' : avg < 20 ? '3' : avg < 26 ? '4' : '5';
  }
  console.log(line);
}

// 2) Die Pixel-Statistik
let msb = 0, bright = 0, tot = 0;
for (let k = 0; k < 0x40000; k += 2) {
  const v = A.ss[A.FB + k] | (A.ss[A.FB + k + 1] << 8);
  if (v & 0x8000) msb++;
  const r = (v >> 10) & 0x1F, g = (v >> 5) & 0x1F, b = v & 0x1F;
  if (r >= 24 && g >= 24 && b >= 24) bright++;
  tot++;
}
console.log('\nMSB=1: ' + msb + '/' + tot + ', hell: ' + bright);
