// r454a.js — Offsettabelle fuer den 23-KB-Block suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
const A = 0x2ae90, B = 0x308a8, N = B - A;
// u16-Werte relativ zum Blockanfang (0..N)
const rel = [];
for (let p = 0; p + 2 <= A; p += 2) {
  const v = d.readUInt16BE(p);
  if (v <= N) rel.push([p, v]);
}
// Laeufe aufsteigender Werte finden
let best = [], run = [];
for (let i = 0; i < rel.length; i++) {
  if (!run.length || (rel[i][0] === run[run.length - 1][0] + 2 && rel[i][1] >= run[run.length - 1][1])) run.push(rel[i]);
  else { if (run.length >= 8) best.push(run.slice()); run = [rel[i]]; }
}
if (run.length >= 8) best.push(run);
console.log('Aufsteigende u16-Laeufe >=8: ' + best.length);
for (const b of best.sort((x, y) => y.length - x.length).slice(0, 5)) {
  console.log('  @0x' + b[0][0].toString(16) + '  ' + b.length + ' Werte  ' + b.slice(0, 8).map(([p, v]) => '0x' + v.toString(16)).join(' '));
}
// Absolute u16-Werte im Blockbereich
const abs = [];
for (let p = 0; p + 2 <= A; p += 2) {
  const v = d.readUInt16BE(p);
  if (v >= A && v < B) abs.push([p, v]);
}
console.log('\nAbsolute u16 im Blockbereich: ' + abs.length);
for (const [p, v] of abs.slice(0, 10)) console.log('  @0x' + p.toString(16) + ' -> 0x' + v.toString(16));
