// frjp056.js — FR.056 vs JP.056: Diff-Cluster + Raw-Dumps (der FR-Text!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const A = fr.readFile('D_SAVIOR/PROGRAM.056'), C = jp.readFile('D_SAVIOR/PROGRAM.056');

const runs = [];
for (let i = 0; i < A.length; i++) {
  if (A[i] !== C[i]) {
    if (runs.length && runs[runs.length - 1].end === i) { runs[runs.length - 1].end++; runs[runs.length - 1].n++; }
    else runs.push({ start: i, end: i + 1, n: 1 });
  }
}
console.log('runs=' + runs.length + ' totalDiffB=' + runs.reduce((s, r) => s + r.end - r.start, 0));
// Cluster: Runs, die <64 asunder liegen → gruppieren
const clusters = [];
for (const r of runs) {
  const last = clusters[clusters.length - 1];
  if (last && r.start - last.end < 64) { last.end = r.end; last.n += r.n; }
  else clusters.push({ start: r.start, end: r.end, n: r.n });
}
console.log('clusters=' + clusters.length);
for (const c of clusters.slice(0, 40)) console.log('  cluster @' + c.start + ' .. ' + c.end + ' (runs ' + c.n + ', span ' + (c.end - c.start) + ')');
// erstes Cluster in voller roher Darstellung FR | JP
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
if (clusters.length) {
  const c0 = clusters[0];
  dh(C, Math.max(0, c0.start - 32), Math.min(A.length, c0.end + 32), 'JP around first cluster');
  dh(A, Math.max(0, c0.start - 32), Math.min(A.length, c0.end + 32), 'FR around first cluster');
}
