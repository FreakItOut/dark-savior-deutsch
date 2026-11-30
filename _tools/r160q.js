// r160q.js — PROGRAM.004: Dialog-Engine @0x1A00 und Seiten-Konsument @0x3DC0
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.004');

function dis(s, n, base) {
  for (let o = s; o < s + n; o += 2) {
    const w = (b[o] << 8) | b[o + 1];
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, base || 0));
  }
}
console.log('=========== @0x19E0-0x1B40 (0x2B9004/0x2D0000!) ===========');
dis(0x19E0, 0x160);
console.log('=========== @0x3D80-0x3EC0 (0x2D03E8!) ===========');
dis(0x3D80, 0x140);
console.log('=========== @0x37F0-0x38C0 (0x2D03E0!) ===========');
dis(0x37F0, 0xD0);
