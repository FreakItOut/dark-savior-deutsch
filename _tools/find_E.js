// find_E.js — Suche das 'E'-Glyph (3 Balken + Stamm) über die ganze Disc
// Binarisierung: nibble != 0 = ink. Vergleich mit E-Mustern (Toleranz ≥ 52/64)
// Varianten: 8x8-Basis, 6-Zeilen-Version, h-flip, 2 Bar-Versionen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

// E-Muster (8x8): die Spiel-Font-E = 3 horizontale Balken + linker Stamm
const E_PATTERNS = [
  [
    '########',
    '#.......',
    '#.......',
    '######..',
    '#.......',
    '#.......',
    '########',
    '........'],
  [
    '########',
    '#.......',
    '#.......',
    '#######.',
    '#.......',
    '#.......',
    '########',
    '........'],
  [
    '.#######',
    '.#......',
    '.#......',
    '.######.',
    '.#......',
    '.#......',
    '.#######',
    '........'],
  [
    '########',
    '#.......',
    '#.......',
    '######..',
    '#.......',
    '#.......',
    '########',
    '#.......'],
];
// zu Binärmustern (64 bit)
function binarize(rows) { return rows.map(r => [...r].map(c => c !== '.' && c !== ' ' ? 1 : 0)); }
function flipH(bm) { return bm.map(r => [...r].reverse()); }

const targets = [];
for (const p of E_PATTERNS) { targets.push(binarize(p)); targets.push(flipH(binarize(p))); }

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
function score(a, b) { let m = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (a[y][x] === b[y][x]) m++; return m; }

const FILES = ['D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.491',
  'D_SAVIOR/PROGRAM.492', 'D_SAVIOR/PROGRAM.493', 'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.496',
  'D_SAVIOR/PROGRAM.505', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.497', 'D_SAVIOR/PROGRAM.498', 'D_SAVIOR/PROGRAM.499',
  'D_SAVIOR/PROGRAM.500', 'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.502', 'D_SAVIOR/PROGRAM.503',
  'D_SAVIOR/PROGRAM.504', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.439'];

const results = [];
for (const FILE of FILES) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  const n = Math.floor(b.length / 32);
  for (let t = 0; t < n; t++) {
    const bm = tileBitmap(b, t * 32);
    // schnell: ink count grob prüfen (E = ~24-30 ink-Pixel)
    let ink = 0; for (const row of bm) for (const v of row) ink += v;
    if (ink < 16 || ink > 40) continue;
    for (const T of targets) {
      const s = score(bm, T);
      if (s >= 52) results.push({ FILE, off: t * 32, score: s, ink });
    }
  }
}
results.sort((a, b2) => b2.score - a.score);
console.log('Treffer (score >= 52/64):');
for (const r of results.slice(0, 20)) console.log('  ' + r.FILE + ' @' + r.off + ' (tile ' + (r.off / 32) + ')  score=' + r.score + '/64  ink=' + r.ink);
console.log('gesamt: ' + results.length);
