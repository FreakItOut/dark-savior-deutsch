// ssfinalread.js — DIE TEXTUR 704x28 mit dem Kontur-Font-Mapping: der lesbare Text!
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
function render(stateFile, label) {
  const A = load(stateFile);
  const BASE = 0x51400;
  console.log('\n=== ' + label + ' ===');
  for (let y = 0; y < 28; y++) {
    let line = '';
    for (let x = 0; x < 704; x++) {
      const b = A.ss[A.V1VRAM + BASE + y * 352 + (x >> 1)];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      // Der Kern (C,D) = '#', die Kontur (5,6) = '@', der Halo (1-4,7-B) = '+', 0/E/F = ' '
      if (n === 12 || n === 13) line += '#';
      else if (n === 5 || n === 6) line += '@';
      else if (n >= 1 && n <= 11) line += '+';
      else line += ' ';
    }
    console.log(line);
  }
}
render('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss', 'State _002: 704 px, der Kern + die Kontur');
