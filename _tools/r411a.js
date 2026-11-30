// r411a.js — Modul-relative Konstanten auf den Buchblock suchen (0x2AE91)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
console.log('PROGRAM.496: ' + d.length + ' B (0x' + d.length.toString(16) + ')');
const LO = 0x20000, HI = 0x31000;
const hits = [];
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= LO && v < HI) hits.push([p, v]);
}
console.log('u32 in [0x' + LO.toString(16) + ',0x' + HI.toString(16) + '): ' + hits.length);
for (const [p, v] of hits.slice(0, 40)) {
  // Umgebung als ASCII
  let s = '';
  for (let k = -8; k < 24; k++) { const b = d[p + k]; s += b >= 32 && b < 127 ? String.fromCharCode(b) : '.'; }
  console.log('  0x' + p.toString(16) + ' -> 0x' + v.toString(16) + '   ' + s);
}
// Exakt 0x2AE91 als u32 oder u16?
for (const [name, val, width] of [['u32', 0x2ae91, 4], ['u16', 0x2ae91 & 0xffff, 2]]) {
  const hits2 = [];
  for (let p = 0; p + width <= d.length; p += 2) {
    const v = width === 4 ? d.readUInt32BE(p) : d.readUInt16BE(p);
    if (v === val) hits2.push(p);
  }
  console.log(name + ' == 0x' + val.toString(16) + ': ' + (hits2.map((x) => '0x' + x.toString(16)).join(', ') || '-'));
}
