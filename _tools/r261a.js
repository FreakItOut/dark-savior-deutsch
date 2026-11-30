// r261a.js — Diff-Regionen im FR-PROGRAM.506
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
const regs = [];
let s = -1;
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) { if (s < 0) s = i; }
  else if (s >= 0) { if (i - s >= 2) regs.push([s, i]); s = -1; }
}
if (s >= 0) regs.push([s, Math.min(a.length, b.length)]);
console.log('Regionen: ' + regs.length);
let total = 0;
for (const [x, y] of regs) { total += y - x; console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + '  (' + (y - x) + ')'); }
console.log('Summe: ' + total);
