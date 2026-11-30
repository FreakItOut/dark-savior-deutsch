// ssbefix.js — Der BE-Fix: die VDP1-Command-Liste mit den korrekten Feldern!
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
  return { ss, V1D: V1.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const R = A.V1D;           // die Vdp1-Struktur (0x34 B)
const VRAM = A.V1D + 0x34; // das VDP1-VRAM!
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];

// 1) Das addr-Feld finden (das u32 < 0x80000 in der Struktur)
console.log('=== Die Vdp1-Struktur (die u32-Kandidaten fuer addr) ===');
let cmdAddr = 0;
for (let o = 0; o < 0x34; o += 2) {
  const v = A.ss.readUInt32LE(R + o);
  if (v < 0x80000) { console.log('@0x' + o.toString(16) + ': u32 = 0x' + v.toString(16)); cmdAddr = v; }
}

// 2) Die Command-Kette ab addr (BE, die korrekten Felder)
console.log('\n=== Die Command-Kette ab 0x' + cmdAddr.toString(16) + ' (BE, die echten Felder) ===');
let addr = cmdAddr;
for (let n = 0; n < 50; n++) {
  const command = rdBE(addr);
  if (command & 0x8000) { console.log('END @0x' + addr.toString(16) + ' (cmd=0x' + command.toString(16) + ')'); break; }
  const skip = command & 0x4000, type = command & 0xF, jump = (command & 0x3000) >> 12;
  const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
  const xa = rdBE(addr + 0xC), ya = rdBE(addr + 0xE);
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  const cm = (pmod >> 3) & 7;
  const cmName = ['4bpp', '4LUT', '8b64', '8b128', '8b256', '15RGB'][cm] || '?';
  console.log('#' + n + ' @0x' + addr.toString(16).padStart(4, '0') + ' typ=' + type + ' jump=' + jump +
    (skip ? ' SKIP' : '') + ' PMOD=0x' + pmod.toString(16).padStart(4, '0') + ' ' + cmName +
    ' COLR=0x' + colr.toString(16).padStart(4, '0') + ' TEX=0x' + (srca * 8).toString(16).padStart(5, '0') +
    ' ' + w + 'x' + h + ' XY=(' + (xa & 0x3FFF) + ',' + (ya & 0x3FFF) + ')');
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (link === 0) { console.log('link=0 -> Ende'); break; } addr = link * 8; }
}
