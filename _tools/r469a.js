// r469a.js — PROGRAM.495: FR-Aenderungen ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.495');
const b = FR.readFile('D_SAVIOR/PROGRAM.495');
console.log('495: ' + a.length + ' B');
const runs = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; runs.push([s, p]); }
}
if (inRun) runs.push([s, a.length]);
console.log('Laeufe: ' + runs.length);
for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 10)) {
  console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + ' (' + (y - x) + ' B)');
}
// groessten Lauf zeigt EU/FR-Bytes
const big = runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
for (let p = Math.max(0, big[0] - 16); p < Math.min(big[0] + 80, a.length); p += 16) {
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
