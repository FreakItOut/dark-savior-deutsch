// stride_detect.js — Diff-Position-Autocorrelation → Record-Stride in 381-Textzone
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381');
const ST = 166751, EN = 184616;
// Diffs
const diffs = [];
for (let i = ST; i < EN; i++) if (F[i] !== J[i]) diffs.push(i);
console.log('diffs=' + diffs.length);
// Histogram mod k
for (const k of [10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 30, 32, 33, 34, 36, 38, 40]) {
  const h = new Array(k).fill(0);
  for (const d of diffs) h[(d - ST) % k]++;
  // welche Reste dominieren?
  const top = h.map((v, r) => [r, v]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  // Gleichverteilungstest: max/k der idealen
  const ideal = diffs.length / k;
  const score = h.reduce((s, v) => s + Math.abs(v - ideal), 0) / diffs.length;
  console.log('k=' + k + '  score=' + score.toFixed(3) + '  top: ' + top.map(t => 'r' + t[0] + '=' + t[1] + ' (' + (t[1] / diffs.length * 100).toFixed(0) + '%)').join(' '));
}
