// r160x.js — Dialog-Setup in PROGRAM.004 (Basis 0x292000)
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000;
function dis(s, n) {
  for (let o = s; o < s + n; o += 2) {
    const w = (p4[o] << 8) | p4[o + 1];
    console.log('0x' + o.toString(16).padStart(5, '0') + ' [0x' + (BASE + o).toString(16) + ']: ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0));
  }
}
console.log('=== 0x1900-0x1A40 ===');
dis(0x1900, 0x140);
console.log('=== 0x1A3C Pool + 0x1A60-0x1AB0 ===');
dis(0x1A60, 0x50);
console.log('=== Thunks: 0xF010 (0x2A1010) und 0x10086 (0x2A1086) ===');
dis(0xF010, 0x30);
dis(0x10086, 0x30);
console.log('=== Pools @0xF1E0-0xF210 (0x2A11E0) ===');
for (let o = 0xF1E0; o < 0xF210; o += 4) console.log('  file 0x' + o.toString(16) + ' (0x' + (BASE + o).toString(16) + '): 0x' + p4.readUInt32BE(o).toString(16));
