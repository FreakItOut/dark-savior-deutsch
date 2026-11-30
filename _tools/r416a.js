// r416a.js — FR-Aenderungen in PROGRAM.496 raeumlich analysieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.496');
const b = FR.readFile('D_SAVIOR/PROGRAM.496');
const runs = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; runs.push([s, p]); }
}
if (inRun) runs.push([s, a.length]);
console.log('Aenderungs-Laeufe: ' + runs.length);
// Groessenverteilung
const sizes = runs.map(([x, y]) => y - x).sort((x, y) => y - x);
console.log('Groesste 15: ' + sizes.slice(0, 15).join(','));
console.log('Kleinste 10: ' + sizes.slice(-10).join(','));
console.log('Summe: ' + sizes.reduce((p, c) => p + c, 0));
// Wo liegen die groessten?
for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 12)) {
  console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + '  (' + (y - x) + ' B)');
}
// Verteilung nach 0x1000-Bloecken
const buckets = new Map();
for (const [x, y] of runs) for (let p = x; p < y; p++) buckets.set(p >> 12, (buckets.get(p >> 12) || 0) + 1);
console.log('Bytes je 4-KB-Block:');
console.log([...buckets].sort((x, y) => x[0] - y[0]).map(([k, v]) => '0x' + (k * 0x1000).toString(16) + ':' + v).join(' '));
