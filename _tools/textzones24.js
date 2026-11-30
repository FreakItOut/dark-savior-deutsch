// textzones24.js — EU↔FR.024-Diff-Cluster (die Text-Zonen!) + das Rendern der größten
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.024'), F = fr.readFile('D_SAVIOR/PROGRAM.024');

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
  if (last && r.start - last.end < 256) { last.end = r.end; last.n += r.n; }
  else clusters.push({ start: r.start, end: r.end, n: r.n });
}
console.log('EU↔FR.024 clusters: ' + clusters.length);
for (const c of clusters.slice(0, 20)) console.log('  @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', diffB ' + c.n + ')');

// Das größte Cluster als Pixel-Bild rendern (20 px breit = die Box-Struktur!)
function nib(v) { return v === 0 ? ' ' : v <= 3 ? '.' : v <= 7 ? '+' : v <= 0xb ? '#' : '@'; }
function render(b, st, widthPx, rows, tag) {
  const widthBytes = widthPx / 2;
  console.log('== ' + tag + ' (' + widthPx + ' px)');
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let x = 0; x < widthBytes; x++) {
      const off = st + r * widthBytes + x;
      if (off >= b.length) break;
      const v = b[off];
      line += nib(v >> 4) + nib(v & 15);
    }
    console.log(line);
  }
}
const biggest = clusters[0];
if (biggest) {
  console.log('\nDas größte Cluster: @' + biggest.start + ' span=' + (biggest.end - biggest.start));
  render(E, biggest.start, 40, 26, 'EU (englisch?) @' + biggest.start);
  render(F, biggest.start, 40, 26, 'FR (französisch?) @' + biggest.start);
}
