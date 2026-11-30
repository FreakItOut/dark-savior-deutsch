// frscatter.js — FR-Diff-Positionen in 505/506 detailliert (EU vs FR) mit Kontext-Dump
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

for (const lab of ['D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.506']) {
  const A = eu.readFile(lab), B = fr.readFile(lab);
  console.log('=== ' + lab + ' len ' + A.length);
  const R = []; let i = 0;
  while (i < A.length) {
    if (A[i] !== B[i]) { const st = i; while (i < A.length && A[i] !== B[i]) i++; R.push([st, i - st]); }
    else i++;
  }
  // Run-Kluster: Runs, die näher als 48 B zusammenliegen, gruppieren
  const clusters = [];
  for (const [st, ln] of R) {
    const last = clusters[clusters.length - 1];
    if (last && st - (last.st + last.ln + last.endpad) < 48) { last.end = st + ln; last.n++; }
    else clusters.push({ st, ln, end: st + ln, n: 1 });
  }
  console.log('runs=' + R.length + ' clusters=' + clusters.length);
  for (const c of clusters.slice(0, 40)) console.log('  cluster @' + c.st + ' .. ' + c.end + '  (runs ' + c.n + ', span ' + (c.end - c.st) + 'B)');
  // Detail: großer Cluster @12864 in 506, @5370 in 505
  const key = R[0];
}
