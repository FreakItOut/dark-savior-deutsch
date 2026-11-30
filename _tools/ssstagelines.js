// ssstagelines.js — Die WRAM-H-Staging-Line-Starts: 0x2A000+0x6EA usw.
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
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0x2A000;

// 1) Die Line-Starts: hex + ascii, beide States, 64 B
const LINES = [0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA];
for (const lo of LINES) {
  const o = BASE + lo;
  let h1 = '', a1 = '', h2 = '';
  for (let k = o; k < o + 40; k++) {
    const b1 = A.ss[A.WH + k], b2 = B.ss[B.WH + k];
    h1 += b1.toString(16).padStart(2, '0') + ' ';
    h2 += (b1 === b2 ? '.' : '#');
    a1 += (b1 >= 32 && b1 < 127) ? String.fromCharCode(b1) : '.';
  }
  console.log('+' + lo.toString(16) + ' @0x' + o.toString(16) + ': ' + a1);
  console.log('   A: ' + h1);
  console.log('   D: ' + h2);
}

// 2) Der Header 0x2A000-0x2A100 (hex, State A)
console.log('\n=== Der Header 0x2A000-0x2A0C0 ===');
for (let o = BASE; o < BASE + 0xC0; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += A.ss[A.WH + k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + (o - BASE).toString(16) + ': ' + h);
}

// 3) Der Bereich 0x2B16B-0x2B200 (das Ende)
console.log('\n=== Das Ende 0x2B160-0x2B200 ===');
for (let o = 0x2B160; o < 0x2B200; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += A.ss[A.WH + k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + o.toString(16) + ': ' + h);
}
