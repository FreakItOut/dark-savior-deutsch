// r496a.js — FR-Aenderungen in PROGRAM.004: groesste Laeufe (Buchseiten?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.004');
const b = FR.readFile('D_SAVIOR/PROGRAM.004');
const runs = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; runs.push([s, p]); }
}
if (inRun) runs.push([s, a.length]);
console.log('FR-Laeufe in 004: ' + runs.length);
for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 12)) {
  console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + '  (' + (y - x) + ' B)');
}
