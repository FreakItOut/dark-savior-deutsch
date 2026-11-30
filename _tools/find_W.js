// find_W.js — Suche das W-Glyph (aus dem User-Screenshot) in allen Formaten/Orientierungen
// W = 16x16, bold-italic. Formate: 1bpp (32 B: 2 B/row), 2bpp (64 B: 4 B/row), 4bpp (128 B: 8 B/row, 4 Tiles tl-tr-bl-br)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

// W-Basis (16x16, 2px-Striche, ohne Slant)
const W1 = [
  '#.....##.....##.',
  '#.....##.....##.',
  '#.....##.....##.',
  '#.....##.....##.',
  '.#....##....##..',
  '.#....##....##..',
  '.#....##....##..',
  '.#....##....##..',
  '..#...##...##...',
  '..#...##...##...',
  '..#..##....##...',
  '..#..##....##...',
  '..#..##....##...',
  '...#.##...##....',
  '...####...##....',
  '...##...........'];
// W schmaler
const W2 = [
  '#.....##.....#..',
  '#.....##.....#..',
  '#.....##.....#..',
  '.#....##....#...',
  '.#....##....#...',
  '.#....##....#...',
  '.#....##....#...',
  '..#...##...#....',
  '..#...##...#....',
  '..#..##....#....',
  '..#..##....#....',
  '...#.##...#.....',
  '...#.##...#.....',
  '...####..#......',
  '...##...........',
  '................'];
function bits(rows) { return rows.map(r => [...r].map(c => c === '#' ? 1 : 0)); }
function shiftRows(bm, dy) { // italic slant: jede Reihe um dy(y) px verschoben (oben mehr)
  return bm.map((r, y) => {
    const sh = Math.round((15 - y) * dy / 15);
    const out = new Array(16).fill(0);
    for (let x = 0; x < 16; x++) { const nx = x + sh; if (nx >= 0 && nx < 16) out[nx] = r[x]; }
    return out;
  });
}
function flipH(bm) { return bm.map(r => [...r].reverse()); }
const targets = [];
for (const base of [bits(W1), bits(W2)]) {
  targets.push(base, flipH(base), shiftRows(base, 4), flipH(shiftRows(base, 4)));
}
console.log('Targets: ' + targets.length);

function bmp1(b, off) { // 1bpp 16x16 = 32 B
  const bm = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    for (let k = 0; k < 2; k++) {
      const v = b[off + y * 2 + k];
      for (let x = 0; x < 8; x++) row.push((v >> (7 - x)) & 1);
    }
    bm.push(row);
  }
  return bm;
}
function bmp2(b, off) { // 2bpp 16x16 = 64 B (4 B/row)
  const bm = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    for (let k = 0; k < 4; k++) {
      const v = b[off + y * 4 + k];
      for (let x = 0; x < 4; x++) row.push((v >> (6 - 2 * x)) & 3 ? 1 : 0);
    }
    bm.push(row);
  }
  return bm;
}
function bmp4(b, off) { // 4bpp 16x16 = 4 tiles à 32 B (tl,tr,bl,br)
  const bm = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    const t = (y < 8) ? 0 : 2, yy = y % 8;
    for (const dt of [0, 1]) {
      const o = off + (t + dt) * 32 + yy * 4;
      for (let k = 0; k < 4; k++) {
        const v = b[o + k];
        row.push((v >> 4) ? 1 : 0, (v & 15) ? 1 : 0);
      }
    }
    bm.push(row);
  }
  return bm;
}
function score(a, t) { let m = 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (a[y][x] === t[y][x]) m++; return m; }
function ink(bm) { let n = 0; for (const r of bm) for (const v of r) n += v; return n; }

const FILES = ['D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.491',
  'D_SAVIOR/PROGRAM.492', 'D_SAVIOR/PROGRAM.493', 'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.505',
  'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.497', 'D_SAVIOR/PROGRAM.498', 'D_SAVIOR/PROGRAM.499',
  'D_SAVIOR/PROGRAM.500', 'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.502', 'D_SAVIOR/PROGRAM.503',
  'D_SAVIOR/PROGRAM.504', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.440',
  'D_SAVIOR/PROGRAM.441', 'D_SAVIOR/PROGRAM.442', 'D_SAVIOR/PROGRAM.443', 'D_SAVIOR/PROGRAM.444'];

const results = [];
for (const FILE of [...new Set(FILES)]) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  // 1bpp slide
  for (let off = 0; off + 32 <= b.length; off++) {
    const bm = bmp1(b, off);
    const i = ink(bm);
    if (i < 30 || i > 100) continue;
    for (const T of targets) {
      const s = score(bm, T);
      if (s >= 200) results.push({ FILE, fmt: '1bpp', off, score: s, ink: i });
    }
  }
  // 2bpp slide (step 4)
  for (let off = 0; off + 64 <= b.length; off += 4) {
    const bm = bmp2(b, off);
    const i = ink(bm);
    if (i < 30 || i > 100) continue;
    for (const T of targets) {
      const s = score(bm, T);
      if (s >= 200) results.push({ FILE, fmt: '2bpp', off, score: s, ink: i });
    }
  }
  // 4bpp at stride 32
  for (let off = 0; off + 128 <= b.length; off += 32) {
    const bm = bmp4(b, off);
    const i = ink(bm);
    if (i < 30 || i > 100) continue;
    for (const T of targets) {
      const s = score(bm, T);
      if (s >= 200) results.push({ FILE, fmt: '4bpp', off, score: s, ink: i });
    }
  }
}
results.sort((a, b2) => b2.score - a.score);
console.log('Treffer >= 200/256:');
for (const r of results.slice(0, 20)) console.log('  ' + r.FILE + ' ' + r.fmt + ' @' + r.off + ' score=' + r.score + '/256 ink=' + r.ink);
console.log('gesamt: ' + results.length);
