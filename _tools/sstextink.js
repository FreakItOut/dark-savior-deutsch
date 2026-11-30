// sstextink.js — Die Tinte isolieren: die Rampe 1-7 als '#', der Rest = ' '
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

function render(ss, V, label, rows, inkSet) {
  console.log('\n=== ' + label + ' ===');
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let x = 0; x < 352; x++) {
      const o = V + BASE + r * 176 + (x >> 1);
      const b = ss[o];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      line += inkSet.has(n) ? '#' : ' ';
    }
    console.log(line);
  }
}
const ramp = new Set([1, 2, 3, 4, 5, 6, 7]);
render(A.ss, A.V1VRAM, 'State _002 (Seite 1 = der Klartext!): die Rampe 1-7', 28, ramp);
render(B.ss, B.V1VRAM, 'State _003 (Seite 2): die Rampe 1-7', 28, ramp);
