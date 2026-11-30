// subclusters.js — Die Diff-Sub-Cluster im 72-kB-Span (die Text-Positionen!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.024'), F = fr.readFile('D_SAVIOR/PROGRAM.024'), J = jp.readFile('D_SAVIOR/PROGRAM.024');

const ST = 280770, EN = 353592;
// EU↔FR Sub-Cluster
const R = [];
for (let i = ST; i < EN; i++) {
  if (E[i] !== F[i]) {
    if (R.length && R[R.length - 1].end === i) { R[R.length - 1].end++; R[R.length - 1].n++; }
    else R.push({ start: i, end: i + 1, n: 1 });
  }
}
const C = [];
for (const r of R) {
  const last = C[C.length - 1];
  if (last && r.start - last.end < 128) { last.end = r.end; last.n += r.n; }
  else C.push({ start: r.start, end: r.end, n: r.n });
}
console.log('EU↔FR Sub-Cluster im Span: ' + C.length);
for (const c of C.slice(0, 40)) console.log('  @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', diffB ' + c.n + ')');
// FR↔JP Sub-Cluster (die Sprach-Unterschiede JP vs FR!)
const R2 = [];
for (let i = ST; i < EN; i++) {
  if (F[i] !== J[i]) {
    if (R2.length && R2[R2.length - 1].end === i) { R2[R2.length - 1].end++; R2[R2.length - 1].n++; }
    else R2.push({ start: i, end: i + 1, n: 1 });
  }
}
const C2 = [];
for (const r of R2) {
  const last = C2[C2.length - 1];
  if (last && r.start - last.end < 128) { last.end = r.end; last.n += r.n; }
  else C2.push({ start: r.start, end: r.end, n: r.n });
}
console.log('\nFR↔JP Sub-Cluster im Span: ' + C2.length);
for (const c of C2.slice(0, 40)) console.log('  @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', diffB ' + c.n + ')');
