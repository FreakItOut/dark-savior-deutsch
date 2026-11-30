// r484a.js — Weitere Baum-/Offsettabelle in PROGRAM.004 suchen (Buch-Codec?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const cands = [];
let run = [];
for (let p = 0; p + 2 <= d.length; p += 2) {
  const v = d.readUInt16BE(p);
  if (v < 0x8000 && (run.length === 0 || v >= run[run.length - 1][1])) {
    run.push([p, v]);
  } else {
    if (run.length >= 80) cands.push(run.slice());
    run = v < 0x8000 ? [[p, v]] : [];
  }
}
if (run.length >= 80) cands.push(run);
console.log('Steigende u16-Laeufe >=80: ' + cands.length);
for (const c of cands.slice(0, 12)) {
  console.log('  @0x' + c[0][0].toString(16) + '  ' + c.length + ' Werte, 0x' + c[0][1].toString(16) + '..0x' + c[c.length - 1][1].toString(16));
}
