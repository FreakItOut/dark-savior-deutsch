// ssbands.js — Die 4 Zeilenbaender (7 px) getrennt: der Kern (5) = '#', die AA = '+'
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
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0x51400;
function nib(ss, V, x, y) {
  const b = ss[V + BASE + y * 176 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
}
function band(ss, V, y0, rows, label) {
  console.log('\n=== ' + label + ' (die Zeilen ' + y0 + '-' + (y0 + rows - 1) + ') ===');
  for (let y = y0; y < y0 + rows; y++) {
    let core = '', all = '';
    for (let x = 0; x < 352; x++) {
      const n = nib(ss, V, x, y);
      core += n === 5 ? '#' : ' ';
      all += n === 5 ? '#' : (n >= 1 && n <= 9 ? '+' : ' ');
    }
    console.log(core + '  |  ' + all);
  }
}
band(A.ss, A.V1VRAM, 0, 7, 'Band 1');
band(A.ss, A.V1VRAM, 7, 7, 'Band 2');
band(A.ss, A.V1VRAM, 14, 7, 'Band 3');
band(A.ss, A.V1VRAM, 21, 7, 'Band 4');
