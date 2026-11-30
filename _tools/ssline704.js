// ssline704.js — DIE TEXTZEILE: 0x51500, 704 px breit, 14 Zeilen — der lesbare Text!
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
const BASE = 0x51500;
function nib(x, y) {
  const b = A.ss[A.V1VRAM + BASE + y * 352 + (x >> 1)];
  return (x & 1) ? (b & 0xF) : (b >> 4);
}
for (const [x0, x1, part] of [[0, 352, 'links'], [352, 704, 'rechts']]) {
  console.log('\n=== Die Zeile: x ' + x0 + '-' + (x1 - 1) + ' (' + part + ') ===');
  for (let y = 0; y < 14; y++) {
    let line = '';
    for (let x = x0; x < x1; x++) {
      const n = nib(x, y);
      if (n === 12 || n === 13) line += '#';
      else if (n === 5 || n === 6) line += '@';
      else if (n >= 1 && n <= 11) line += '+';
      else line += ' ';
    }
    console.log(line);
  }
}
