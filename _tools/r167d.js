// r167d.js — Kandidat @0x8B00 disassemblieren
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
console.log('=== @0x8AC0 - 0x8BC0 ===');
dis(0x8AC0, 0x100);
console.log('=== Pools 0x8B60-0x8B90 als u32 (Speicher-Adressen) ===');
for (let o = 0x8B40; o < 0x8BA0; o += 4) {
  const v = p4.readUInt32BE(o);
  console.log('  file 0x' + o.toString(16) + ': 0x' + v.toString(16).padStart(8, '0') + (v >= BASE && v < 0x2D0000 ? '  <== WRAM' : ''));
}
