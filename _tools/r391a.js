// r391a.js — Vertikale Tinten-Grenzen (Zeilen) fuer Bezugsbuchstaben
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = { '8x12': { start: 0x15774, h: 12 }, '8x15': { start: 0x15c3a, h: 15 } };
function glyph(f, code) {
  const rows = [];
  const o = f.start + (code - 0x21) * f.h;
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < 8; x++) {
      const bit = y * 8 + x;
      r.push((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
for (const [name, f] of Object.entries(FONTS)) {
  console.log('\n' + name);
  for (const code of [0x41, 0x61, 0x6f, 0x75, 0x62, 0x64, 0x68, 0x6b, 0x6c, 0x74, 0x73, 0x66, 0x67, 0x70, 0x71, 0x79, 0x6a]) {
    const g = glyph(f, code);
    let minY = 99, maxY = -1;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < 8; x++) if (g[y][x]) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    console.log('  ' + JSON.stringify(String.fromCharCode(code)) + ': Zeilen ' + minY + '..' + maxY);
  }
}
