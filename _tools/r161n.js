// r161n.js — Der Zeichen-Renderer (Rueckruf) file 0x3E08-0x3F80
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000;
function dis(s, n) {
  for (let o = s; o < s + n; o += 2) {
    if (o + 1 >= p4.length) break;
    const w = (p4[o] << 8) | p4[o + 1];
    console.log('0x' + o.toString(16).padStart(5, '0') + ' [' + (BASE + o).toString(16) + ']: ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0));
  }
}
console.log('=== file 0x3E08 - 0x3F00 ===');
dis(0x3E08, 0xF8);
console.log('=== file 0x3F00 - 0x3FD0 ===');
dis(0x3F00, 0xD0);
console.log('=== Pools 0x3FD0-0x4050 ===');
for (let o = 0x3FC0; o < 0x4060; o += 4) {
  const v = p4.readUInt32BE(o);
  const sw = x => ((x & 0xFF) << 8) | ((x >> 8) & 0xFF);
  const mem = ((sw((v >>> 16) & 0xFFFF) << 16) | sw(v & 0xFFFF)) >>> 0;
  console.log('  file 0x' + o.toString(16) + ': raw=0x' + v.toString(16).padStart(8, '0') + '  mem=0x' + mem.toString(16).padStart(8, '0'));
}
