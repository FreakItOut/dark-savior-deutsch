// sswalk2.js — Der VOLLE Command-Walk mit CALL/RETURN (die Text-Commands finden!)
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
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];

let addr = 0, ret = null, n = 0;
const seen = new Set();
while (n < 3000) {
  const ctrl = rdBE(addr);
  if ((ctrl & 0xF000) === 0xF000) { console.log('END @0x' + addr.toString(16)); break; }
  const type = ctrl & 0xF, jump = (ctrl & 0x3000) >> 12;
  const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  const cm = (pmod >> 3) & 7;
  const key = addr;
  const dup = seen.has(key);
  seen.add(key);
  if (type <= 3 && w <= 64 && h <= 64) {
    console.log('#' + n + ' @0x' + addr.toString(16) + ' typ' + type + ' jump' + jump + ' TEX=0x' + (srca * 8).toString(16) +
      ' ' + w + 'x' + h + ' CM' + cm + (dup ? ' DUP' : ''));
  }
  if (type <= 3 && !dup) {
    // Textur-Dimensionen interessant: die kleinen = Glyphen?
  }
  if (jump === 0) addr += 0x20;
  else if (jump === 1) { const l = rdBE(addr + 2); if (!l) break; addr = l * 8; }
  else if (jump === 2) { ret = (addr + 0x20); const l = rdBE(addr + 2); if (!l) break; addr = l * 8; }
  else { addr = ret !== null ? ret : addr + 0x20; ret = null; }
  if (addr >= 0x80000) { console.log('OUT @0x' + addr.toString(16)); break; }
  n++;
}
