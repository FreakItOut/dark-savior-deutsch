// r230a.js — FR-Diffs in PROGRAM.495 (Menue) als Strings zeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.495');
const b = FR.readFile('D_SAVIOR/PROGRAM.495');
const regs = [];
let s = -1;
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) { if (s < 0) s = i; }
  else if (s >= 0) { if (i - s >= 4) regs.push([s, i]); s = -1; }
}
if (s >= 0) regs.push([s, Math.min(a.length, b.length)]);
console.log('Regionen: ' + regs.length);
for (const [s0, e0] of regs) {
  const lo = Math.max(0, s0 - 24), hi = Math.min(a.length, e0 + 24);
  const ea = a.slice(lo, hi).toString('latin1').replace(/[^\x20-\x7e]/g, '.');
  const eb = b.slice(lo, hi).toString('latin1').replace(/[^\x20-\x7e]/g, '.');
  console.log('--- 0x' + s0.toString(16) + '..0x' + e0.toString(16) + ' (' + (e0 - s0) + ' B)');
  console.log('  EU: ' + JSON.stringify(ea));
  console.log('  FR: ' + JSON.stringify(eb));
}
