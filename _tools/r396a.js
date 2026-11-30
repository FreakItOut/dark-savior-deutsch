// r396a.js — Breitentabelle fuer Zeichen suchen (99 Werte nahe der Schrift)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
// Kandidaten: mind. 90 aufeinanderfolgende Bytes mit Werten 0..16
const hits = [];
let run = 0, start = 0;
for (let p = 0; p < P4.length; p++) {
  const v = P4[p];
  if (v <= 16) { if (run === 0) start = p; run++; }
  else { if (run >= 90) hits.push([start, run]); run = 0; }
}
if (run >= 90) hits.push([start, run]);
console.log('Laeufe >=90 Bytes mit Werten 0..16: ' + hits.length);
for (const [s, n] of hits.slice(0, 20)) {
  const vals = [...P4.slice(s, s + 16)].join(',');
  console.log('  0x' + s.toString(16) + '  Laenge ' + n + '  erste: ' + vals);
}
