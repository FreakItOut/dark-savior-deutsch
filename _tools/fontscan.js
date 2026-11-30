// fontscan.js — Suche die Save-Screen-Font-Tilebank in 506 (und 495/491)
// Heuristik:fenster von 2 kB; pro Fenster:
//   - Anteil 32-B-Units mit Rows0/7 = 00 (BG-rand) ODER
//   - Anteil der Bytes mit Nibbles aus 0..9 (Ink-Zone) etc
// Wir scoren die "tile-ish"-Dichte und melden die Top-Kandidaten
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discEU = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const FILES = args(process.argv.slice(2));
function args(a) { return a.length ? a : ['D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495']; }

for (const FILE of FILES) {
  const b = discEU.readFile(FILE);
  console.log('== ' + FILE + ' len=' + b.length);
  const score = [];
  for (let off = 0; off + 2048 <= b.length; off += 512) {
    let tiles = 0, good = 0, zeros = 0;
    for (let t = off; t + 32 <= off + 512; t += 32) {
      tiles++;
      // tile-rule: row 0 & row 7 = all bg (0x00) — typische Glyph-Box
      const r0 = b[t] | b[t+1] | b[t+2]|b[t+3], r7 = b[t+28]|b[t+29]|b[t+30]|b[t+31];
      let ink = 0;
      for (let k = t; k < t + 32; k++) { const v = b[k]; if (v !== 0 && v !== 0xff) ink++; }
      if ((r0 === 0 && r7 === 0) || (ink >= 4 && ink <= 28)) good++;
      if (b[t] === 0) zeros++;
    }
    score.push({ off, frac: good / tiles, zeros });
  }
  const topN = 6;
  const out = score.slice().sort((a, zz) => zz.frac - a.frac).slice(0, topN);
  console.log('Top-' + topN + ' tile-ish fenster (frac-of-tiles "glyph-ish", 512-B-Fenster):');
  for (const s of out) console.log('   @' + s.off + '  frac=' + s.frac.toFixed(2) + ' (' + (s.zeros / 512 / 32 * 100).toFixed(0) + '% tile bg');
  // längste Kette der fenster mit frac>=0.6
  let best = { st: 0, len: 0 }, cur = { st: 0, len: 0 };
  for (const s of score) {
    if (s.frac >= 0.6) {
      if (cur.len === 0 || cur.st + cur.len * 512 === s.off) { if (cur.len === 0 && cur.st === 0) cur.st = s.off; cur.len++; }
      else { cur = { st: s.off, len: 1 }; }
      if (cur.len > best.len) best = { st: cur.st, len: cur.len };
    } else cur = { st: 0, len: 0 };
  }
  best.len = best.len || 0;
  console.log('  -> längste tile-chain: @' + best.st + ' len=' + (best.len * 512) + ' B');
}
