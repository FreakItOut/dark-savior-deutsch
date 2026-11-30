// r282a.js — PROGRAM.496: FR-geaenderte Region als u16-Tabelle ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.496');
const b = FR.readFile('D_SAVIOR/PROGRAM.496');
// Diff-Grenzen
let first = -1, last = -1, n = 0;
for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) { if (first < 0) first = i; last = i; n++; }
console.log('Diff: ' + n + ' Bytes, 0x' + first.toString(16) + '..0x' + last.toString(16));
function dumpU16(d, lo, hi, tag) {
  console.log('\n=== ' + tag + ' 0x' + lo.toString(16) + '..0x' + hi.toString(16) + ' (u16 BE)');
  for (let p = lo; p < hi; p += 32) {
    const row = [];
    for (let k = 0; k < 16; k++) row.push(d.readUInt16BE(p + k * 2).toString(16).padStart(3, '0'));
    console.log('  ' + p.toString(16) + '  ' + row.join(' '));
  }
}
dumpU16(a, 0x2ae00, 0x2b000, 'EU');
dumpU16(b, 0x2ae00, 0x2b000, 'FR');
