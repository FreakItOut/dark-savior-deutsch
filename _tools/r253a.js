// r253a.js — PROGRAM.506: alle 16-Bit-BE-Strings ab 0x24C00
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.506');
console.log('PROGRAM.506 ' + d.length + ' B');
// 16-Bit-BE-Zeichen ab geradem Offset
for (let p = 0x24c00; p + 1 < d.length;) {
  const c = d.readUInt16BE(p);
  if (c >= 0x20 && c < 0x7f) {
    let s = '', q = p;
    while (q + 1 < d.length) {
      const v = d.readUInt16BE(q);
      if (v >= 0x20 && v < 0x7f) { s += String.fromCharCode(v); q += 2; }
      else if (v === 0x0a || v === 0x0d) { s += '|'; q += 2; }
      else break;
    }
    if (s.length >= 4) { console.log('0x' + p.toString(16).padStart(6, '0') + ' (' + s.length + '): ' + JSON.stringify(s)); p = q; continue; }
  }
  p += 2;
}
