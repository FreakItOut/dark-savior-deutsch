// ssscanbright.js — Der Scan nach hellen Pixeln (der weisse Text!) in VDP1-VRAM + WRAM-H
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
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, V1VRAM: V1.data + 0x32, WH: O.data + 0x10000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const V = A.V1VRAM;

// 1) VDP1-VRAM als 16bpp: die hellen Pixel pro 0x400-Block
console.log('=== VDP1-VRAM 16bpp: helle Pixel (r,g,b >= 24) pro 0x400-Block ===');
const per = [];
for (let blk = 0; blk < 0x80000 / 0x400; blk++) {
  let bright = 0, white = 0;
  for (let k = 0; k < 0x400; k += 2) {
    const v = A.ss[V + blk * 0x400 + k] | (A.ss[V + blk * 0x400 + k + 1] << 8);
    const r = (v >> 10) & 0x1F, g = (v >> 5) & 0x1F, b = v & 0x1F;
    if (r >= 24 && g >= 24 && b >= 24) { bright++; if (v === 0x7FFF) white++; }
  }
  if (bright > 20) per.push([blk, bright, white]);
}
per.sort((a, b) => b[1] - a[1]);
for (const [blk, br, wh] of per.slice(0, 12)) console.log('  Block 0x' + (blk * 0x400).toString(16) + ': ' + br + ' hell, ' + wh + ' weiss');

// 2) 8bpp-Interpretation derselben Region: die 0en + die Wertebreite
console.log('\n=== VDP1-VRAM 0x51400-0x52800: die 0-Byte-Zeilen als 8bpp-Bitmap (352 breit) ===');
for (let r = 0; r < 16; r++) {
  let line = '';
  for (let x = 0; x < 352; x++) {
    const o = 0x51400 + r * 352 + x;
    if (o >= 0x52800) break;
    const b = A.ss[V + o];
    line += b === 0 ? '#' : (b < 100 ? '+' : (b < 200 ? '-' : '.'));
  }
  console.log(line);
}

// 3) WRAM-H 0x2A000-0x2B200: das Byte-Histogramm + der A/B-Diff-Charakter
const hist = {};
for (let k = 0x2A000; k < 0x2B200; k++) {
  const b = A.ss[A.WH + k];
  hist[b] = (hist[b] || 0) + 1;
}
console.log('\n=== WRAM-H 0x2A000-0x2B200: das Histogramm ===');
console.log(Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ':' + v).join(' '));
