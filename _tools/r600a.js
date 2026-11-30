// r600a.js - EU<->FR Diff von PROGRAM.004 (Buchseite) lokalisieren
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
console.log('EU ' + eu.length + ' B, FR ' + fr.length + ' B');
const max = Math.min(eu.length, fr.length);
const runs = [];
let s = -1;
for (let i = 0; i < max; i++) {
  if (eu[i] !== fr[i]) { if (s < 0) s = i; }
  else if (s >= 0) { runs.push([s, i]); s = -1; }
}
if (s >= 0) runs.push([s, max]);
let tot = 0;
for (const [a, b] of runs) tot += b - a;
console.log('Diff-Runs: ' + runs.length + ', Diff-Bytes: ' + tot);
// Cluster mit Luecke <= 64 zusammenfassen
const clusters = [];
for (const [a, b] of runs) {
  if (clusters.length && a - clusters[clusters.length - 1][1] <= 64) clusters[clusters.length - 1][1] = b;
  else clusters.push([a, b]);
}
console.log('Cluster (Luecke<=64): ' + clusters.length);
for (const [a, b] of clusters) {
  let n = 0;
  for (let i = a; i < b; i++) if (eu[i] !== fr[i]) n++;
  console.log('   0x' + a.toString(16) + '..0x' + b.toString(16) + '  span=' + (b - a) + '  diff=' + n);
}
