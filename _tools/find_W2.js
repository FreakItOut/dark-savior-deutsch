// find_W2.js — W-Suche mit Ink-Overlap-Metrik + 16x16-Zellen-Koherenz-Run-Search
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

// W: bold-italic, 16x16 — die Striche folgen dem Slant (+3 px über die Höhe)
const WBASE = [
  '..##........##..',
  '..##........##..',
  '..##........##..',
  '..##........##..',
  '...##......##...',
  '...##......##...',
  '...##......##...',
  '...##......##...',
  '....##....##....',
  '....##....##....',
  '....##....##....',
  '.....##..##.....',
  '.....##..##.....',
  '.....##..##.....',
  '.....######.....',
  '................'];
function bits(rows) { return rows.map(r => [...r].map(c => c === '#' ? 1 : 0)); }
function shiftRows(bm, maxShift) { // top = nach rechts verschoben (italic)
  return bm.map((r, y) => {
    const sh = Math.round((15 - y) * maxShift / 15);
    const out = new Array(16).fill(0);
    for (let x = 0; x < 16; x++) { const nx = x + sh; if (nx >= 0 && nx < 16) out[nx] = r[x]; }
    return out;
  });
}
const targets = [];
for (const sh of [0, 3, 5]) {
  const t = shiftRows(bits(WBASE), sh);
  targets.push(t);
  targets.push(t.map(r => [...r].reverse()));
}
const tInk = targets.map(T => { let n = 0; for (const r of T) for (const v of r) n += v; return n; });
console.log('Targets: ' + targets.length + ', ink je: ' + tInk.join(','));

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
function bmp4(b, off) { // 4bpp 16x16 = 4 tiles tl-tr-bl-br
  const bm = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    const t = (y < 8) ? 0 : 2, yy = y % 8;
    for (const dt of [0, 1]) {
      const o = off + (t + dt) * 32 + yy * 4;
      for (let k = 0; k < 4; k++) { const v = b[o + k]; row.push((v >> 4) ? 1 : 0, (v & 15) ? 1 : 0); }
    }
    bm.push(row);
  }
  return bm;
}
function ink(bm) { let n = 0; for (const r of bm) for (const v of r) n += v; return n; }
// Ink-Overlap: wie viel des Target-Ink = gedeckt, und wie viel des Bitmap-Ink = Target-Ink
function overlap(bm, T) {
  let hit = 0, extra = 0;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (T[y][x] === 1 && bm[y][x] === 1) hit++;
    if (T[y][x] === 0 && bm[y][x] === 1) extra++;
  }
  const tI = tInk[targets.indexOf(T)] || 0;
  const bI = ink(bm);
  if (tI === 0 || bI === 0) return 0;
  const cover = hit / tI;          // wie viel vom W = gezeichnet
  const prec = hit / bI;           // wie viel vom Bitmap = W
  return cover * prec * 2 / (cover + prec + 1e-9); // harmonisches Mittel
}

const FILES = ['D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.491',
  'D_SAVIOR/PROGRAM.492', 'D_SAVIOR/PROGRAM.493', 'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.505',
  'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.497', 'D_SAVIOR/PROGRAM.498', 'D_SAVIOR/PROGRAM.499',
  'D_SAVIOR/PROGRAM.500', 'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.502', 'D_SAVIOR/PROGRAM.503',
  'D_SAVIOR/PROGRAM.504', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.513',
  'D_SAVIOR/PROGRAM.516', 'D_SAVIOR/PROGRAM.440', 'D_SAVIOR/PROGRAM.441', 'D_SAVIOR/PROGRAM.442',
  'D_SAVIOR/PROGRAM.443', 'D_SAVIOR/PROGRAM.444', 'D_SAVIOR/PROGRAM.445'];

const results = [];
for (const FILE of [...new Set(FILES)]) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  // 1bpp slide
  for (let off = 0; off + 32 <= b.length; off++) {
    const bm = bmp1(b, off);
    const i = ink(bm);
    if (i < 30 || i > 120) continue;
    for (let ti = 0; ti < targets.length; ti++) {
      const o = overlap(bm, targets[ti]);
      if (o >= 0.72) results.push({ FILE, fmt: '1bpp', off, score: o.toFixed(2), ink: i, t: ti });
    }
  }
  // 4bpp stride 32
  for (let off = 0; off + 128 <= b.length; off += 32) {
    const bm = bmp4(b, off);
    const i = ink(bm);
    if (i < 30 || i > 120) continue;
    for (let ti = 0; ti < targets.length; ti++) {
      const o = overlap(bm, targets[ti]);
      if (o >= 0.72) results.push({ FILE, fmt: '4bpp', off, score: o.toFixed(2), ink: i, t: ti });
    }
  }
}
results.sort((a, b2) => b2.score - a.score);
console.log('Treffer (overlap >= 0.72):');
for (const r of results.slice(0, 24)) console.log('  ' + r.FILE + ' ' + r.fmt + ' @' + r.off + ' ov=' + r.score + ' ink=' + r.ink + ' target#' + r.t);
console.log('gesamt: ' + results.length);
