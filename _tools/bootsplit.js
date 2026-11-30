// bootsplit.js — EU↔FR 0BOOT.DIFF-Cluster (wo hat FR die 0BOOT umbenannt?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('0BOOT.BIN'), B = fr.readFile('0BOOT.BIN');
const runs = [];
for (let i = 0; i < A.length; i++) {
  if (A[i] !== B[i]) {
    if (runs.length && runs[runs.length - 1].end === i) { runs[runs.length - 1].end++; runs[runs.length - 1].n++; }
    else runs.push({ start: i, end: i + 1, n: 1 });
  }
}
const clusters = [];
for (const r of runs) {
  const last = clusters[clusters.length - 1];
  if (last && r.start - last.end < 64) { last.end = r.end; last.n += r.n; }
  else clusters.push({ start: r.start, end: r.end, n: r.n });
}
console.log('runs=' + runs.length + ' diffB=' + runs.reduce((s, r) => s + r.end - r.start, 0) + ' clusters=' + clusters.length);
for (const c of clusters) console.log('   @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', runs ' + c.n + ')');
