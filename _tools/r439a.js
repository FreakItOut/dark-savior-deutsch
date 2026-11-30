// r439a.js — PROGRAM.505 untersuchen (Buch-Modul?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.505');
const b = FR.readFile('D_SAVIOR/PROGRAM.505');
console.log('PROGRAM.505: ' + a.length + ' B');
// Kopf
let h = '', s = '';
for (let p = 0; p < 64; p++) { h += a[p].toString(16).padStart(2, '0') + ' '; s += a[p] >= 32 && a[p] < 127 ? String.fromCharCode(a[p]) : '.'; }
console.log('Kopf: ' + h + ' ' + s);
console.log('u32@4 = 0x' + a.readUInt32BE(4).toString(16));
// FR-Diff-Bereiche
const runs = [];
let inRun = false, st = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; st = p; }
  else if (!d && inRun) { inRun = false; runs.push([st, p]); }
}
if (inRun) runs.push([st, a.length]);
console.log('FR-Laeufe: ' + runs.length);
for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 12)) {
  console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + ' (' + (y - x) + ' B)');
}
// Inhalt der groessten Aenderung ansehen
const big = runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
for (let p = big[0] - 16; p < Math.min(big[0] + 96, a.length); p += 16) {
  let ha = '', hb = '', sa = '', sb = '';
  for (let k = 0; k < 16; k++) {
    ha += a[p + k].toString(16).padStart(2, '0') + ' ';
    hb += b[p + k].toString(16).padStart(2, '0') + ' ';
    sa += a[p + k] >= 32 && a[p + k] < 127 ? String.fromCharCode(a[p + k]) : '.';
    sb += b[p + k] >= 32 && b[p + k] < 127 ? String.fromCharCode(b[p + k]) : '.';
  }
  console.log('  0x' + p.toString(16) + ' EU ' + ha + sa);
  console.log('   ' + ' '.repeat(11) + ' FR ' + hb + sb);
}
