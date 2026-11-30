// r508a.js — Die 13 Strukturen als Felder (u32) anzeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const ptrs = [];
for (let p = 0x17b00; p < 0x17b00 + 0x400; p += 4) {
  const v = d.readUInt32BE(p);
  if (v >= 0x2a9000 && v < 0x2b0000) ptrs.push(v); else break;
}
for (const v of ptrs) {
  const off = v - 0x292000;
  const size = d.readUInt16BE(off);
  const f = [];
  for (let k = 0; k < 12; k++) f.push('0x' + d.readUInt32BE(off + k * 4).toString(16));
  console.log('0x' + v.toString(16) + '  u16=0x' + size.toString(16) + '  ' + f.join(' '));
}
