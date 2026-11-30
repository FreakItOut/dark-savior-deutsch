// r160i.js — Die Tabellen im 507: Char-Tabelle (0x40) und 0x3D2-Bereich
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');
function vis(s, n, w = 16) {
  for (let o = s; o < s + n; o += w) {
    let h = '', a = '';
    for (let k = o; k < Math.min(o + w, s + n); k++) { h += b[k].toString(16).padStart(2, '0') + ' '; const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + h.padEnd(w * 3) + ' ' + a);
  }
}
console.log('=== Char-Tabelle 0x40 (228 x 4 B?) ===');
let pairs = [];
for (let i = 0; i < 228; i++) {
  const o = 0x40 + i * 4;
  pairs.push([b.readUInt16BE(o), b.readUInt16BE(o + 2)]);
}
for (let i = 0; i < 228; i += 8) {
  console.log('  [' + String(i).padStart(3) + '] ' + pairs.slice(i, i + 8).map(p => p[0].toString(16).padStart(2, '0') + ':' + p[1].toString(16)).join('  '));
}
console.log('=== Bereich 0x3C8-0x520 ===');
vis(0x3C8, 0x158);
console.log('=== Bereich 0xA10-0xB40 ===');
vis(0xA10, 0x130);
console.log('=== Bereich 0xC6C0-0xC760 ===');
vis(0xC6C0, 0xA0);
console.log('=== Bereich 0xDF80-0xE020 ===');
vis(0xDF80, 0xA0);
console.log('=== letzte 0x60 Bytes ===');
vis(b.length - 0x60, 0x60);
// Kopf als u32
console.log('=== Kopf u32 BE ===');
for (let o = 0; o < 0x40; o += 4) console.log('  0x' + o.toString(16) + ': 0x' + b.readUInt32BE(o).toString(16) + '   (off=0x' + (b.readUInt32BE(o) - 0x2B9000).toString(16) + ')');
