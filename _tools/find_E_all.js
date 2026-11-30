// find_E_all.js — Full-Disc-E-Suche: das 'E'-Glyph (3 Balken + Stamm) in ALLEN Dateien
// 4bpp 8x8-Tiles, Toleranz >= 58/64, mit der Cluster-Ausgabe (die Fontbänke = die Runs!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const E_PATTERNS = [
  ['########', '#.......', '#.......', '######..', '#.......', '#.......', '########', '........'],
  ['########', '#.......', '#.......', '#######.', '#.......', '#.......', '########', '........'],
  ['.#######', '.#......', '.#......', '.######.', '.#......', '.#......', '.#######', '........'],
];
function binarize(rows) { return rows.map(r => [...r].map(c => (c === '#' || c === '.') ? 1 : 0)); }
function flipH(bm) { return bm.map(r => [...r].reverse()); }
const targets = [];
for (const p of E_PATTERNS) { targets.push(binarize(p)); targets.push(flipH(binarize(p))); }
// target-Stats: die ink-Range
const tInk = targets.map(T => T.reduce((s, r) => s + r.reduce((a, v) => a + v, 0), 0));
console.log('targets: ' + targets.length + ', ink: ' + tInk.join(','));

function tileBitmap(b, off) {
  const bm = [];
  for (let y = 0; y < 8; y++) {
    const row = [];
    for (let x = 0; x < 4; x++) {
      const v = b[off + y * 4 + x];
      row.push(v >> 4 === 0 ? 0 : 1, (v & 15) === 0 ? 0 : 1);
    }
    bm.push(row);
  }
  return bm;
}
function inkOf(bm) { let n = 0; for (const r of bm) for (const v of r) n += v; return n; }
function score(a, T) { let m = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (a[y][x] === T[y][x]) m++; return m; }

const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 6000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

const allHits = [];
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  const n = Math.floor(b.length / 32);
  const hits = [];
  for (let t = 0; t < n; t++) {
    const off = t * 32;
    const bm = tileBitmap(b, off);
    const i = inkOf(bm);
    if (i < 14 || i > 40) continue;
    for (const T of targets) {
      const s = score(bm, T);
      if (s >= 58) { hits.push({ off, score: s, ink: i }); break; }
    }
  }
  if (hits.length) {
    // Cluster: die Hits < 512 B auseinander
    const cl = [];
    for (const h of hits) {
      const last = cl[cl.length - 1];
      if (last && h.off - last.end < 512) { last.end = h.off + 32; last.n++; }
      else cl.push({ start: h.off, end: h.off + 32, n: 1 });
    }
    cl.sort((a, b2) => b2.n - a.n);
    console.log(FILE + ': hits=' + hits.length + '  clusters: ' + cl.slice(0, 3).map(c => '@' + c.start + ' x' + c.n).join('  '));
    allHits.push({ FILE, hits, cl });
  }
}
console.log('\nFiles mit E-Treffern: ' + allHits.length);
// Die Top-Cluster global
const flat = [];
for (const f of allHits) for (const c of f.cl) flat.push({ FILE: f.FILE, ...c });
flat.sort((a, b2) => b2.n - a.n);
console.log('\nTop-15 E-Cluster global:');
for (const c of flat.slice(0, 15)) console.log('  ' + c.FILE + ' @' + c.start + ' (x' + c.n + ')');
