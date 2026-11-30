// garian496.js — FR.496: Diff-Cluster + Garian-Mustersuche NUR in den FR-Diff-Bytes
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.496'), F = fr.readFile('D_SAVIOR/PROGRAM.496');

// Diff-Cluster EU↔FR
const runs = [];
for (let i = 0; i < E.length; i++) {
  if (E[i] !== F[i]) {
    if (runs.length && runs[runs.length - 1].end === i) { runs[runs.length - 1].end++; runs[runs.length - 1].n++; }
    else runs.push({ start: i, end: i + 1, n: 1 });
  }
}
const clusters = [];
for (const r of runs) {
  const last = clusters[clusters.length - 1];
  if (last && r.start - last.end < 96) { last.end = r.end; last.n += r.n; }
  else clusters.push({ start: r.start, end: r.end, n: r.n });
}
console.log('FR.496 diff clusters: ' + clusters.length);
for (const c of clusters.slice(0, 20)) console.log('  @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', runs ' + c.n + ')');

// Die FR-Diff-Bytes als Stream (nur die Positionen, wo FR ≠ EU)
const diffBytesF = [], diffBytesE = [];
for (const r of runs) { diffBytesF.push(F[r.start]); diffBytesE.push(E[r.start]); }
console.log('\nFR-Diff-Byte-Stream (erste 96): ' + diffBytesF.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));

// Garian-Muster im FR-Diff-Stream
const cand = [];
for (let i = 0; i + 6 <= diffBytesF.length; i++) {
  const w = [diffBytesF[i], diffBytesF[i+1], diffBytesF[i+2], diffBytesF[i+3], diffBytesF[i+4], diffBytesF[i+5]];
  if (w[1] !== w[4]) continue;
  if (new Set(w).size !== 5) continue;
  cand.push({ i, w });
}
console.log('\nGarian-Muster im FR-Diff-Stream: ' + cand.length);
const aH = {};
for (const c of cand) aH[c.w[1]] = (aH[c.w[1]] || 0) + 1;
console.log("w[1] ('a'): " + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
for (const c of cand.slice(0, 14)) console.log('  @diff' + c.i + ': ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));

// Cluster 1 (@2726+) roh dumpen: EU vs FR
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
console.log('');
dh(F, 2700, 2900, 'FR.496 @2700 (Cluster 1)');
dh(E, 2700, 2900, 'EU.496 @2700');
