// ssfindwhite.js — Der Scan nach dem weissen Text: die 0-Nibble-Konzentrationen im VDP2-VRAM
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
  const V1 = blocks.find(b => b.tag === 'VDP1');
  return { ss, VRAM: V2.data + 0x124, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Die 0-Nibbles pro 0x100-Block (VDP2-VRAM)
console.log('=== VDP2-VRAM: die 0-Nibbles pro 0x100-Block (Top 25) ===');
const stats = [];
for (let blk = 0; blk < 0x80000 / 0x100; blk++) {
  let c0 = 0;
  for (let k = 0; k < 0x100; k++) {
    const b = A.ss[A.VRAM + blk * 0x100 + k];
    if ((b >> 4) === 0) c0++;
    if ((b & 0xF) === 0) c0++;
  }
  stats.push([blk * 0x100, c0]);
}
stats.sort((a, b) => b[1] - a[1]);
for (const [o, c] of stats.slice(0, 25)) console.log('  0x' + o.toString(16) + ': ' + c + '/512');

// Dasselbe fuer VDP1-VRAM
console.log('\n=== VDP1-VRAM: die 0-Nibbles pro 0x100-Block (Top 15) ===');
const st2 = [];
for (let blk = 0; blk < 0x80000 / 0x100; blk++) {
  let c0 = 0;
  for (let k = 0; k < 0x100; k++) {
    const b = A.ss[A.V1VRAM + blk * 0x100 + k];
    if ((b >> 4) === 0) c0++;
    if ((b & 0xF) === 0) c0++;
  }
  st2.push([blk * 0x100, c0]);
}
st2.sort((a, b) => b[1] - a[1]);
for (const [o, c] of st2.slice(0, 15)) console.log('  0x' + o.toString(16) + ': ' + c + '/512');
