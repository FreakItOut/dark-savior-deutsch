// codec1.js — EU/JP/FR Parallel-Analyse: Histogramme + längste gemeinsamer Run
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

const E = eu.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381'), F = fr.readFile('D_SAVIOR/PROGRAM.381');

// (a) Histogramme (Anzahl Nullen, 0x80+, max run)
function stats(b, tag) {
  let z = 0, hi = 0, best = 0, run = 0, rt = 0;
  const h = new Array(256).fill(0);
  for (const v of b) { h[v]++; if (v === 0) { z++; run++; if (run > best) best = run } else run = 0; if (v >= 0x80) hi++; }
  console.log(tag + ': len=' + b.length + ' z=' + z + ' (' + (z / b.length * 100).toFixed(1) + '%) hi=' + hi + ' (' + (hi / b.length * 100).toFixed(1) + '%) zeroMaxRun=' + best + ' top: ' +
    h.map((c, v) => [v, c]).sort((x, y) => y[1] - x[1]).slice(0, 6).map(x => x[0].toString(16) + ':' + x[1]).join(' '));
}
stats(E, 'EU.381');
stats(J, 'JP.381');
stats(F, 'FR.381');

// (b) LCS: längster gemeinsamer Substring (nur Run ≥ 64 suchen, Sample-Matching)
function lcsRuns(X, Y, minLen, limit) {
  // Map erste 3 Bytes von Y auf Positionen
  const map = new Map();
  for (let j = 0; j + 2 < Y.length; j++) {
    const k = (Y[j] << 16) | (Y[j + 1] << 8) | Y[j + 2];
    let a = map.get(k); if (!a) { a = []; map.set(k, a); }
    a.push(j);
  }
  const hits = [];
  for (let i = 0; i + minLen <= X.length; i++) {
    const k = (X[i] << 16) | (X[i + 1] << 8) | X[i + 2];
    const cand = map.get(k);
    if (!cand) continue;
    for (const j of cand.slice(0, 4)) {
      let l = 3;
      while (i + l < X.length && j + l < Y.length && X[i + l] === Y[j + l]) l++;
      if (l >= minLen) { hits.push({ lx: i, ly: j, len: l }); i += Math.max(1, l - 1); }
    }
    if (hits.length > limit) break;
  }
  return hits;
}
console.log('\nLCS EU↔JP (minLen 64):');
for (const h of lcsRuns(E, J, 64, 40)) console.log('  EU@' + h.lx + ' (~JP@' + h.ly + ') len=' + h.len);
console.log('LCS JP↔FR (minLen 64):');
for (const h of lcsRuns(J, F, 64, 40)) console.log('  JP@' + h.lx + ' (~FR@' + h.ly + ') len=' + h.len);
console.log('LCS EU↔FR (minLen 64):');
for (const h of lcsRuns(E, F, 64, 40)) console.log('  EU@' + h.lx + ' (~FR@' + h.ly + ') len=' + h.len);
