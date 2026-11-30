// ssstagecode.js — Der Stage-Code @WRAM-L 0x60000: disassemblieren + analysieren
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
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
  return { ss, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const WL = A.WL;
// Der Code-Bereich anzeigen: 0x60000-0x60100 als Hex + Disasm
console.log('=== WRAM-L 0x60000-0x60140 (der Stage-Code-Einstieg) ===');
for (let o = 0x60000; o < 0x60140; o += 2) {
  const w = (A.ss[WL + o] << 8) | A.ss[WL + o + 1];
  const d = disasm16(w, o, 0);
  console.log('0x' + o.toString(16) + ': ' + w.toString(16).padStart(4, '0') + '  ' + d);
}
