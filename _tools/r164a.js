// r164a.js — Decoder-Suche: program.004 @0xD6B0 und @0x13350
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
    console.log('0x' + o.toString(16).padStart(6, '0') + ' [' + (BASE + o).toString(16) + ']: ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0));
  }
}
console.log('=========== @0xD620-0xD760 (0x2B9000-Referenz @0xD6B0) ===========');
dis(0xD620, 0x120);
console.log('=========== @0x132A0-0x13410 (@0x13350) ===========');
dis(0x132A0, 0x150);
