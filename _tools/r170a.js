// r170a.js — Laufzeit-Codec-Cluster 0x6011A18..0x6011E00 disassemblieren
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const b = fs.readFileSync('_work/wramh_be.bin'); // jetzt echtes Big-Endian
function dis(s, n, label) {
  console.log('=== ' + label + ' @0x' + s.toString(16) + ' (RAM 0x060' + s.toString(16).padStart(5, '0') + ') ===');
  for (let o = s; o < s + n; o += 2) {
    if (o + 1 >= b.length) break;
    const w = (b[o] << 8) | b[o + 1];
    let extra = '';
    if ((w & 0xF000) === 0xD000) {
      const t = (((0x6000000 + o) + 4) & ~3) + (w & 0xFF) * 4;
      extra = '   ; ->0x' + t.toString(16);
    } else if ((w & 0xF000) === 0x9000) {
      const t = (((0x6000000 + o) + 4) & ~3) + (w & 0xFF) * 2;
      extra = '   ; ->0x' + t.toString(16);
    }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0) + extra);
  }
}
dis(0x11A18, 0xC0, 'FUN_06011A18');
dis(0x11D94, 0x100, 'FUN_06011D94 (200 Insns, 32 Bit-Ops)');
