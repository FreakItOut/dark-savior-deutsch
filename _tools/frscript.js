// frscript.js — FR↔JP Arbeits-Hunks für 011/030/078/024 (Genres + erste Cluster-Werte)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

for (const n of ['011', '030', '078', '024', '381', '024']) {
  const A = fr.readFile('D_SAVIOR/PROGRAM.' + n), C = jp.readFile('D_SAVIOR/PROGRAM.' + n);
  const n3 = Math.min(A.length, C.length);
  const runs = [];
  for (let i = 0; i < n3; i++) {
    if (A[i] !== C[i]) {
      if (runs.length && runs[runs.length - 1].end === i) { runs[runs.length - 1].end++; runs[runs.length - 1].n++; }
      else runs.push({ start: i, end: i + 1, n: 1 });
    }
  }
  const clusters = [];
  for (const r of runs) {
    const last = clusters[clusters.length - 1];
    if (last && r.start - last.end < 128) { last.end = r.end; last.n += r.n; }
    else clusters.push({ start: r.start, end: r.end, n: r.n });
  }
  const total = runs.reduce((s, r) => s + r.end - r.start, 0);
  console.log('PROGRAM.' + n + ' FR vs JP: runs=' + runs.length + ' diffB=' + total + ' clusters=' + clusters.length);
  for (const c of clusters.slice(0, 14)) console.log('   @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', runs ' + c.n + ')');
}
