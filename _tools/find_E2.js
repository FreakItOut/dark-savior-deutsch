// find_E2.js — Font-Suche im 1bpp/2bpp-Format (BIOS-Stil-Bitfonts)
// 1bpp: 8 Bytes/Glyph (8 rows à 1 Byte, MSB links). 2bpp: 16 Bytes (8 rows à 2 Bytes).
// Muster: E, U, N, L (orthogonal, aus "NEUE"/"Loeschen").
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const PAT = {
  E: ['########', '#.......', '#.......', '######..', '#.......', '#.......', '########', '........'],
  U: ['#.......', '#.......', '#.......', '#.......', '#.......', '#.......', '########', '........'],
  N: ['#...#...', '##..#...', '#.#.#...', '#..##...', '#...#...', '#...#...', '#...#...', '#...#...'],
  L: ['#.......', '#.......', '#.......', '#.......', '#.......', '#.......', '########', '........'],
};
function bits(rows) { return rows.map(r => [...r].map(c => c === '#' ? 1 : 0)); }
function flipH(bm) { return bm.map(r => [...r].slice().reverse()); }

// 1bpp: Glyph = 8 Bytes; byte[y] = bits
function tile1(b, off) {
  const bm = [];
  for (let y = 0; y < 8; y++) {
    const v = b[off + y];
    const row = []; for (let x = 0; x < 8; x++) row.push((v >> (7 - x)) & 1);
    bm.push(row);
  }
  return bm;
}
// 2bpp: 16 Bytes; 2 Bytes/row, 4 px/byte (MSB links)
function tile2(b, off) {
  const bm = [];
  for (let y = 0; y < 8; y++) {
    const row = [];
    for (let k = 0; k < 2; k++) {
      const v = b[off + y * 2 + k];
      for (let x = 0; x < 4; x++) row.push((v >> (6 - 2 * x)) & 3 ? 1 : 0);
    }
    bm.push(row);
  }
  return bm;
}
function score(a, b2) { let m = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (a[y][x] === b2[y][x]) m++; return m; }
function inkCount(bm) { let n = 0; for (const r of bm) for (const v of r) n += v; return n; }

const FILES = ['D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.491',
  'D_SAVIOR/PROGRAM.492', 'D_SAVIOR/PROGRAM.493', 'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.505',
  '0BOOT.BIN', 'D_SAVIOR/PROGRAM.497', 'D_SAVIOR/PROGRAM.498', 'D_SAVIOR/PROGRAM.499', 'D_SAVIOR/PROGRAM.500',
  'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.502', 'D_SAVIOR/PROGRAM.503', 'D_SAVIOR/PROGRAM.504',
  'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.496'];

const results = [];
for (const FILE of [...new Set(FILES)]) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  // 1bpp scan (E + U + L, beide Flips)
  for (let off = 0; off + 8 <= b.length; off++) {
    const bm = tile1(b, off);
    const ink = inkCount(bm);
    if (ink < 14 || ink > 46) continue;
    for (const [ch] of [['E'], ['U'], ['L']]) {
      const base = bits(PAT[ch]);
      for (const T of [base, flipH(base)]) {
        const s = score(bm, T);
        if (s >= 58) results.push({ FILE, fmt: '1bpp', off, score: s, ink, ch });
      }
    }
  }
  // 2bpp scan
  for (let off = 0; off + 16 <= b.length; off += 1) {
    const bm = tile2(b, off);
    const ink = inkCount(bm);
    if (ink < 14 || ink > 46) continue;
    for (const [ch] of [['E'], ['U'], ['L']]) {
      const base = bits(PAT[ch]);
      for (const T of [base, flipH(base)]) {
        const s = score(bm, T);
        if (s >= 58) results.push({ FILE, fmt: '2bpp', off, score: s, ink, ch });
      }
    }
  }
}
results.sort((a, b2) => b2.score - a.score);
console.log('Treffer >= 58/64:');
for (const r of results.slice(0, 30)) console.log('  ' + r.FILE + ' ' + r.fmt + ' @' + r.off + ' score=' + r.score + ' ink=' + r.ink + ' (' + r.ch + ')');
console.log('gesamt: ' + results.length);
