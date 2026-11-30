// r174a.js — FUN_002A4EE0 Rohassembly
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const b = fs.readFileSync('_work/PROGRAM004.bin');
const R = 0x292000;
const s = 0x2A4EE0 - R;
for (let o = s; o < s + 0xF8; o += 2) {
  const w = (b[o] << 8) | b[o + 1];
  let extra = '';
  if ((w & 0xF000) === 0xD000) {
    const t = (((R + o) + 4) & ~3) + (w & 0xFF) * 4;
    extra = '   ; ->0x' + t.toString(16);
  } else if ((w & 0xF000) === 0x9000) {
    const t = (((R + o) + 4) & ~3) + (w & 0xFF) * 2;
    extra = '   ; ->0x' + t.toString(16) + ' = 0x' + b.readUInt16BE(t - R).toString(16);
  }
  console.log('RAM 0x' + (R + o).toString(16) + ' [file 0x' + o.toString(16) + ']: ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0) + extra);
}
