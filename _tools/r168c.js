// r168c.js — Die vier anderen 0x2B9004-Nutzer disassemblieren
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000;
function dis(s, n, label) {
  console.log('=== ' + label + ' : file 0x' + s.toString(16) + ' (+0x' + n.toString(16) + ') ===');
  for (let o = s; o < s + n; o += 2) {
    if (o + 1 >= p4.length) break;
    const w = (p4[o] << 8) | p4[o + 1];
    console.log('  0x' + o.toString(16).padStart(5, '0') + ' [' + (BASE + o).toString(16) + ']: ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0));
  }
}
dis(0x18C0, 0x120, 'Nutzer A (0x18F0)');
dis(0x2A10, 0x160, 'Nutzer B/C (0x2A34, 0x2A9C, 0x2B04)');
