// rosetta507.js — Die Garian-Suche in FR.507-Diff-Zone + die EU-Codes an denselben Positionen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');

const ST = 8134, EN = 50902;
// 1) Die Garian-Muster in den FR-Rohbytes (die Diff-Zone)
const hits = [];
for (let i = ST; i + 6 <= EN; i++) {
  const w = [F[i], F[i+1], F[i+2], F[i+3], F[i+4], F[i+5]];
  if (w[1] !== w[4]) continue;
  if (new Set(w).size !== 5) continue;
  if (w[1] < 0x20) continue;
  hits.push({ i, w });
}
console.log('Garian-Muster in FR.507-Diff-Zone: ' + hits.length);
// 2) An derselben Position: die EU-Bytes (das Englische!)
console.log('\nDie Paare (FR-Muster | EU-gleichposition):');
for (const h of hits.slice(0, 24)) {
  const eu6 = Array.from({ length: 6 }, (_, k) => E[h.i + k].toString(16).padStart(2, '0')).join(' ');
  const fr6 = h.w.map(v => v.toString(16).padStart(2, '0')).join(' ');
  console.log('  @' + h.i + '  FR[' + fr6 + ']  EU[' + eu6 + ']');
}
// 3) Die 'a'-Kandidaten-Verteilung
const aH = {};
for (const h of hits) aH[h.w[1]] = (aH[h.w[1]] || 0) + 1;
console.log("\nw[1] ('a'-Kandidat): " + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));

// 4) Die EU-Seite: die Garian-Suche (das englische Garian = das gleiche Muster!)
const hitsE = [];
for (let i = ST; i + 6 <= EN; i++) {
  const w = [E[i], E[i+1], E[i+2], E[i+3], E[i+4], E[i+5]];
  if (w[1] !== w[4]) continue;
  if (new Set(w).size !== 5) continue;
  if (w[1] < 0x20) continue;
  hitsE.push({ i, w });
}
console.log('\nGarian-Muster in EU.507-Diff-Zone: ' + hitsE.length);
const aHE = {};
for (const h of hitsE) aHE[h.w[1]] = (aHE[h.w[1]] || 0) + 1;
console.log("w[1] ('a'): " + Object.entries(aHE).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
for (const h of hitsE.slice(0, 24)) {
  const fr6 = Array.from({ length: 6 }, (_, k) => F[h.i + k].toString(16).padStart(2, '0')).join(' ');
  const eu6 = h.w.map(v => v.toString(16).padStart(2, '0')).join(' ');
  console.log('  @' + h.i + '  EU[' + eu6 + ']  FR[' + fr6 + ']');
}
