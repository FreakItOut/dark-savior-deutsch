// ss8bpp.js — Das Quartier 0x60000 als 8bpp 512x256: der Text = die Werte 0-5!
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
  return { ss, VRAM: V2.data + 0x124 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const BASE = 0x60000;

// Das Byte-Histogramm des Quartiers
const hist = {};
for (let k = 0; k < 0x20000; k++) {
  const b = A.ss[A.VRAM + BASE + k];
  hist[b] = (hist[b] || 0) + 1;
}
console.log('Das Byte-Histogramm 0x60000 (Top 20): ' + Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([k, v]) => k + ':' + v).join(' '));

// Der Render 8bpp 512 breit, die Zeilen 30-70 (der Box-Bereich), die Werte 0-5 = die Tinte
console.log('\n=== Die Zeilen 30-69 als 8bpp 512 px (0-2=#, 3-5=+) ===');
for (let y = 30; y < 70; y++) {
  let line = '';
  for (let x = 0; x < 512; x++) {
    const b = A.ss[A.VRAM + BASE + y * 512 + x];
    line += b <= 2 ? '#' : b <= 5 ? '+' : ' ';
  }
  console.log(line);
}
