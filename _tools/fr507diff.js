// fr507diff.js — FR.507-Diff-Cluster (die FR-Dialog-Edits!) + die Vorbereitung für die Charset-Rosetta
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');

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
console.log('EU↔FR.507 clusters: ' + clusters.length);
for (const c of clusters.slice(0, 30)) console.log('  @' + c.start + '..' + c.end + ' (span ' + (c.end - c.start) + ', diffB ' + c.n + ')');

// Die Cluster-Inhalte in eine Datei dumpen (für die nächste Session: die Rosetta-Analyse!)
let out = '';
for (const c of clusters.slice(0, 12)) {
  out += '=== CLUSTER @' + c.start + '..' + c.end + ' (diffB ' + c.n + ') ===\n';
  for (let o = Math.max(0, c.start - 16); o < Math.min(E.length, c.end + 16); o += 16) {
    let e = '', f = '';
    for (let k = o; k < o + 16 && k < E.length; k++) {
      const inC = k >= c.start && k < c.end;
      e += (inC ? '[' : ' ') + E[k].toString(16).padStart(2, '0') + (inC ? ']' : ' ');
      f += (inC ? '[' : ' ') + F[k].toString(16).padStart(2, '0') + (inC ? ']' : ' ');
    }
    out += String(o).padStart(7) + ' EU ' + e + '\n        FR ' + f + '\n';
  }
  out += '\n';
}
fs.writeFileSync('_work/fr507_clusters.txt', out, 'utf8');
console.log('\nDie Cluster-Dumps: _work/fr507_clusters.txt (' + out.length + ' B)');
console.log('Die naechste Session: die FR-Anker ("De quoi as-tu reve ?", "Nick: ...Vite...")');
console.log('in diesen Clustern suchen = die Charset-Rosetta!');
