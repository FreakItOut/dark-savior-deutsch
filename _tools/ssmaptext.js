// ssmaptext.js — DIE MAP @0x7C000 + die Tiles @0x51000 = DER DIALOGTEXT!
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
const MAP = 0x7C000, TILES = 0x51000;

// Die Map-Zeilen 16-28, die Zellen 0-63: die Namen anzeigen
console.log('=== Die Map @0x7C000: die Zeilen 16-28 (die char#s der Zellen 10-58) ===');
for (let r = 16; r < 28; r++) {
  let line = '';
  for (let c = 10; c < 58; c++) {
    const o = A.VRAM + MAP + (r * 64 + c) * 2;
    const name = A.ss[o] | (A.ss[o + 1] << 8);
    const ch = name & 0xFFF;
    line += (ch === 0 ? '  . ' : ch.toString(16).padStart(4, '0') + ' ');
  }
  console.log('r' + r + ': ' + line);
}

// Der Render: die Textzeilen = die Map-Zellen als 8x8-Tiles
function nibCh(n) { return n === 0 ? '#' : n <= 2 ? '+' : n === 0xf ? ' ' : n <= 6 ? '-' : '?'; }
console.log('\n=== Der Render: die Zeilen 18-27, die Zellen 14-54, die Tiles 8x8 ===');
for (let r = 18; r < 28; r++) {
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let c = 14; c < 55; c++) {
      const o = A.VRAM + MAP + (r * 64 + c) * 2;
      const name = A.ss[o] | (A.ss[o + 1] << 8);
      const chNo = name & 0xFFF;
      for (let x = 0; x < 8; x++) {
        const b = A.ss[A.VRAM + TILES + chNo * 32 + y * 4 + (x >> 1)];
        const n = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nibCh(n);
      }
      line += '|';
    }
    console.log(line);
  }
  console.log('');
}
