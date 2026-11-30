// r721a.js — Basis 0x06030000 bestaetigen: viele Literale im Modulbereich?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.506');
for (const base of [0x06030000, 0x0600c000, 0x002b9000, 0x06020000]) {
  const lo = base, hi = base + d.length;
  let n = 0; const samples = [];
  for (let p = 0; p + 4 <= d.length; p += 2) {
    const v = d.readUInt32BE(p);
    if (v >= lo && v < hi) { n++; if (samples.length < 5) samples.push('0x' + p.toString(16) + '->0x' + v.toString(16)); }
  }
  console.log('Basis 0x' + base.toString(16) + ': ' + n + ' Literale  ' + samples.join(' '));
}
