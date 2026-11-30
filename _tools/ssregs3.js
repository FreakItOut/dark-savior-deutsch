// ssregs3.js — Die VDP2-Register dekodieren: die Layer-Formate + die Bitmap-Basen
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
  return { ss, R: V2.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Der Dump 0x00-0x80
console.log('=== Die VDP2-Register (u16, 0x00-0x80) ===');
const regs = [];
for (let k = 0; k < 0x80; k += 2) {
  const v = A.ss[A.R + k] | (A.ss[A.R + k + 1] << 8);
  regs.push(v);
  console.log('0x' + k.toString(16).padStart(2, '0') + ': 0x' + v.toString(16).padStart(4, '0') + '  0b' + v.toString(2).padStart(16, '0'));
}

// Die Anker finden
function findReg(val, name) {
  for (let k = 0; k < 0x80; k += 2) {
    if (regs[k / 2] === val) console.log('-> ' + name + ' (0x' + val.toString(16) + ') @0x' + k.toString(16));
  }
}
console.log('\n=== Die Anker ===');
findReg(0x8011, 'TVMD');
findReg(0x0013, 'BGON');
findReg(0xC0EC, 'PNCN0');
findReg(0x3E3E, 'MPABN0');
findReg(0x3F3F, 'MPABN1');
