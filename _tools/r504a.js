// r504a.js — Alle Item-Datensaetze: Kopfbytes vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
// Zeigertabelle ab 0x17B00 lesen, bis Werte nicht mehr in 0x2AD000..0x2B0000 liegen
const ptrs = [];
for (let p = 0x17b00; p < 0x17b00 + 0x400; p += 4) {
  const v = d.readUInt32BE(p);
  if (v >= 0x2a9000 && v < 0x2b0000) ptrs.push(v); else break;
}
console.log('Zeiger: ' + ptrs.length);
for (const v of ptrs.slice(0, 20)) {
  const off = v - 0x292000;
  const size = d.readUInt16BE(off);
  let hex = '';
  for (let k = 2; k < 18; k++) hex += d[off + k].toString(16).padStart(2, '0') + ' ';
  console.log('  0x' + v.toString(16) + ' (Datei 0x' + off.toString(16) + ')  size=0x' + size.toString(16) + '  ' + hex);
}
