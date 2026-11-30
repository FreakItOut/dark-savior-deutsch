// r279a.js — FR-Diff in PROGRAM.496 untersuchen (Item-Buch?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.496');
const b = FR.readFile('D_SAVIOR/PROGRAM.496');
const regs = [];
let s = -1;
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) { if (s < 0) s = i; }
  else if (s >= 0) { if (i - s >= 4) regs.push([s, i]); s = -1; }
}
if (s >= 0) regs.push([s, Math.min(a.length, b.length)]);
console.log('Regionen: ' + regs.length);
let total = 0;
for (const [x, y] of regs) total += y - x;
console.log('Summe Bytes: ' + total);
for (const [x, y] of regs.slice(0, 14)) {
  const lo = Math.max(0, x - 16), hi = Math.min(a.length, y + 16);
  console.log('\n--- 0x' + x.toString(16) + '..0x' + y.toString(16) + ' (' + (y - x) + ')');
  for (let p = lo; p < hi; p += 16) {
    const ra = [...a.slice(p, p + 16)].map(v => v.toString(16).padStart(2, '0')).join(' ');
    const rb = [...b.slice(p, p + 16)].map(v => v.toString(16).padStart(2, '0')).join(' ');
    const sa = [...a.slice(p, p + 16)].map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    const sb = [...b.slice(p, p + 16)].map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    console.log('  EU ' + ra + ' ' + sa);
    console.log('  FR ' + rb + ' ' + sb);
  }
}
