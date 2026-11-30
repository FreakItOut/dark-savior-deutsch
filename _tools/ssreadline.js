// ssreadline.js — Die Textzeile 1 @0x51400 (704x14) in 2 Haelften, fein aufgeloest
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
const BASE = 0x51400;
// Der Stride = 352 B = 704 px! Die Zeile 1 = die Zeilen 0-13
function nib(x, y) {
  const b = A.ss[A.V1VRAM + BASE + y * 352 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
}
for (const [x0, x1] of [[0, 352], [352, 704]]) {
  console.log('\n=== Die Zeile 1, x ' + x0 + '-' + (x1 - 1) + ' ===');
  for (let y = 0; y < 14; y++) {
    let line = '';
    for (let x = x0; x < x1; x++) {
      const n = nib(x, y);
      if (n === 12 || n === 13) line += '#';      // der weisse Kern
      else if (n === 5 || n === 6) line += '@';   // die dunkle Kontur
      else if (n >= 1 && n <= 11) line += '+';    // der Halo
      else line += ' ';                            // 0/E/F
    }
    console.log(line);
  }
}
