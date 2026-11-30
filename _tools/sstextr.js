// sstextr.js — Die VDP1-Textur 0x51400+ als 4bpp: Nibble-Histogramm + Render bei 352/704 px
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
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
const BASE = 0x51400, LEN = 0x1400;

// 1) Das Nibble-Histogramm
const hist = {};
for (let k = 0; k < LEN; k++) {
  const b = A.ss[V + BASE + k];
  hist[b >> 4] = (hist[b >> 4] || 0) + 1;
  hist[b & 0xF] = (hist[b & 0xF] || 0) + 1;
}
console.log('Das Nibble-Histogramm: ' + Array.from({ length: 16 }, (_, i) => i + ':' + (hist[i] || 0)).join(' '));

// 2) Der Render: alle 16 Werte = eigene Zeichen
const CH = ['#', '@', '+', '%', '4', '=', '&', '*', 'o', 'O', 'A', 'B', 'C', 'D', 'E', ' '];
function render(bpr, rows, label) {
  console.log('\n=== ' + label + ' (' + bpr * 2 + ' px, ' + rows + ' Zeilen) ===');
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let x = 0; x < bpr * 2; x++) {
      const o = BASE + r * bpr + (x >> 1);
      if (o >= BASE + LEN) { line += ' '; continue; }
      const b = A.ss[V + o];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      line += CH[n];
    }
    console.log(line);
  }
}
render(176, 29, '4bpp @352 px');
render(352, 14, '4bpp @704 px');
