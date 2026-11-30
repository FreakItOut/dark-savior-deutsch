// r516a.js — Breitentabellen-Kandidaten (Schrift) in 0BOOT und PROGRAM.004/512/518-529
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = ['0BOOT.BIN', 'D_SAVIOR/PROGRAM.004', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.003', 'D_SAVIOR/PROGRAM.005', 'D_SAVIOR/PROGRAM.007'];
for (let n = 518; n <= 529; n++) files.push('D_SAVIOR/PROGRAM.' + n);
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  const hits = [];
  let run = 0, start = 0;
  for (let p = 0; p < d.length; p++) {
    const v = d[p];
    if (v >= 3 && v <= 18) { if (run === 0) start = p; run++; }
    else { if (run >= 80) hits.push([start, run]); run = 0; }
  }
  if (run >= 80) hits.push([start, run]);
  if (hits.length) {
    console.log(name + ':');
    for (const [s, n] of hits.slice(0, 8)) console.log('   0x' + s.toString(16) + '  ' + n + ' Werte  (Mittel ' + (() => { let t = 0; for (let k = 0; k < n; k++) t += d[s + k]; return (t / n).toFixed(1); })() + ')');
  }
}
