// r161a.js — Der Konsument des Seitenzeigers: 0x2A66BE = file 0x146BE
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
console.log('=== 0x146A0-0x14840 (Ziel von 0x2A66BE) ===');
dis(0x146A0, 0x1A0);
console.log('=== Pools in der Naehe ===');
for (let o = 0x14840; o < 0x14880; o += 4) console.log('  file 0x' + o.toString(16) + ': raw=0x' + p4.readUInt32BE(o).toString(16) + ' -> mem=0x' + (((((p4.readUInt32BE(o) >>> 16) & 0xFFFF) & 0xFF) << 24 | (((p4.readUInt32BE(o) >>> 16) & 0xFFFF) >>> 8) << 16 | ((p4.readUInt32BE(o) & 0xFFFF) & 0xFF) << 8 | ((p4.readUInt32BE(o) & 0xFFFF) >>> 8)) >>> 0).toString(16));
