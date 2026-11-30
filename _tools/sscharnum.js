// sscharnum.js — Die Char#-Formel: die Kombinationen des Supplements (0x0C) + die Namen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;

// Die PNCN0 = 0xC0EC: N0SCN4-0 = 0x0C = 12, N0SPLT6-4 = 7
// Der Mode 1: der char# = 12 bits (die name-D11-0) — hmm — aber die +0x800 = die +2048
// Die Kandidaten für die 0x8702:
const v = 0x8702;
const cands = [
  ['D11-0 (mode 1)', v & 0xFFF],
  ['D11-0 + SCN<<12', (v & 0xFFF) | (0x0C << 12)],
  ['D9-0 + SCN<<10', (v & 0x3FF) | (0x0C << 10)],
  ['D10-0 + SCN<<11', (v & 0x7FF) | (0x0C << 11)],
  ['(v>>8)&0xFF', (v >> 8) & 0xFF],
  ['(v>>8)&0xFF + 0x200', ((v >> 8) & 0xFF) + 0x200],
  ['D11-0 >> hmm', (v >> 11) & 0x1F],
  ['(v>>11)&0x1F + SCN<<5', ((v >> 11) & 0x1F) | (0x0C << 5)],
  ['D9-0 + SCN<<11 + 0x200', (v & 0x3FF) | (0x0C << 11)],
];

function renderTile(charNo, label) {
  const art = [];
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      art.push(nib === 0 ? '.' : '#');
    }
  }
  return art.join('');
}
// Der Test: die Kandidaten + die "+1-Offsets" (die Sequenz +0x800 = der char#+?)
for (const [label, c] of cands) {
  const a0 = renderTile(c), a1 = renderTile(c + 1);
  console.log(label + ': char#' + c + ' = ' + a0.slice(0, 24) + ' | +1: ' + a1.slice(0, 24));
}
// Die Suche: das 'T'-Muster (die 0x54): die 8x8: die rows = [11111111, 00110000, ...]
// Der T-Glyph (das 8-px): [0xFF, 0x30, 0x30, 0x30, 0x30, 0x30, 0x30, 0x30] als das 1bpp!
// Das 4bpp: das byte = die 2 px: das T = [ff, ff, 33, 33, 33, 33, 33, 33...] — hmm
// Die Suche: das byte-Pattern [0x33, 0x33] (die 2-px-Stem-Spalte!) — hmm zu generisch
// BESSER: das Suchen der Glyphen-Zeile [0xff, 0xff] (die volle Zeile!) + die darunter die schmalen
console.log('\n=== Das Suchen der T-Form: die Zeilen [0xFF,0xFF] (die volle Top-Zeile!) ===');
// Das T = die row0 = die volle 8-px = das 4bpp = [0x??]: die px = die Farbe f (die weiß!) — hmm
// Die Farbe = ?? — das Suchen: die 8-Byte-Zeile wo das byte0 = das byte1 ≠ 0 (die volle breite!)
let found = 0;
for (let off = 0; off + 32 <= 0x80000 && found < 30; off += 32) {
  // Das Tile: die row0 = die 4 bytes = die 8 px: die px 0-7 = alle ≠ 0 UND die gleich?
  const b0 = ss[VRAM + off], b1 = ss[VRAM + off + 1], b2 = ss[VRAM + off + 2], b3 = ss[VRAM + off + 3];
  if (b0 === 0 || b0 !== b1 || b1 !== b2 || b2 !== b3) continue;
  // Die row1 = die schmalen (die px 3-4 = die Nicht-0, die rest = 0? oder die = die = hmm)
  const c0 = ss[VRAM + off + 4], c1 = ss[VRAM + off + 5], c2 = ss[VRAM + off + 6], c3 = ss[VRAM + off + 7];
  if (c0 !== 0 && c1 !== 0 && c0 === c1 && c2 === 0 && c3 === 0) {
    // Das row2-7 = die gleiche schmale Struktur
    let stem = true;
    for (let y = 2; y < 8; y++) {
      const d0 = ss[VRAM + off + y * 4], d1 = ss[VRAM + off + y * 4 + 1], d2 = ss[VRAM + off + y * 4 + 2], d3 = ss[VRAM + off + y * 4 + 3];
      if (d0 !== c0 || d1 !== c1 || d2 !== c2 || d3 !== c3) { stem = false; break; }
    }
    if (stem) {
      console.log('  T-Kandidat @VRAM+0x' + off.toString(16) + ' (char#' + (off / 32) + '): die bytes = ' +
        [...ss.slice(VRAM + off, VRAM + off + 32)].map(x => x.toString(16).padStart(2, '0')).join(' '));
      found++;
    }
  }
}
