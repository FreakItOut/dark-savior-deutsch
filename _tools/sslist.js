// sslist.js — DIE COMMAND-LISTE: ab 0, durch 0x8000 hindurch, BE + die echten Felder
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
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];

let addr = 0;
for (let n = 0; n < 200; n++) {
  const command = rdBE(addr);
  if (command === 0xF000 || (command & 0xF000) === 0xF000) { console.log('ENDE @0x' + addr.toString(16) + ' (0x' + command.toString(16) + ')'); break; }
  if (addr > 0x7FFE0) break;
  const type = command & 0xF, jump = (command & 0x3000) >> 12;
  const pmod = rdBE(addr + 4), colr = rdBE(addr + 6), srca = rdBE(addr + 8), size = rdBE(addr + 0xA);
  const xa = rdBE(addr + 0xC), ya = rdBE(addr + 0xE);
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  const cm = (pmod >> 3) & 7;
  const cmName = ['4bpp', '4LUT', '8b64', '8b128', '8b256', '15RGB'][cm] || '?';
  const typeName = ['NSprite', 'SSprite', 'DSprite', 'DSprt*', 'Polygon', 'Polyline', 'Line', 'Polyln*',
    'UsrClip', 'SysClip', 'LocalC', 'UsrClp*', '??', '??', '??', '??'][type];
  let line = '#' + String(n).padStart(3) + ' @0x' + addr.toString(16).padStart(4, '0') + ' ' + typeName.padEnd(8);
  if (type <= 7) {
    line += ' TEX=0x' + (srca * 8).toString(16).padStart(5, '0') + ' ' + String(w).padStart(3) + 'x' + String(h).padStart(3) +
      ' COLR=0x' + colr.toString(16).padStart(4, '0') + ' CM=' + cmName.padEnd(6) + ' XY=(' + (xa & 0x3FFF) + ',' + (ya & 0x3FFF) + ')';
  } else if (type === 10) {
    line += ' LOCAL=(' + (xa & 0x3FFF) + ',' + (ya & 0x3FFF) + ')';
  } else if (type === 8 || type === 11) {
    line += ' USRCLIP=(' + (xa & 0x3FFF) + ',' + (ya & 0x3FFF) + ')-(' + (rdBE(addr + 0x14) & 0x3FFF) + ',' + (rdBE(addr + 0x16) & 0x3FFF) + ')';
  }
  console.log(line);
  if (jump === 0) addr += 0x20;
  else { const link = rdBE(addr + 2); if (!link) break; addr = link * 8; }
}
