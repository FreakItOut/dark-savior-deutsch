// r390a.js — Tinten-Grenzen aller Buchstaben (wo faengt das Zeichen an?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = {
  '8x12': { start: 0x15774, w: 8, h: 12, first: 0x21 },
  '8x15': { start: 0x15c3a, w: 8, h: 15, first: 0x21 },
};
function glyph(f, code) {
  const rows = [];
  const o = f.start + (code - f.first) * f.h;
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      r.push((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
for (const [name, f] of Object.entries(FONTS)) {
  console.log('\n' + name + '  (Zeichen: minX..maxX)');
  const out = [];
  for (let code = 0x41; code <= 0x7a; code++) {
    if (code > 0x5a && code < 0x61) continue;
    const g = glyph(f, code);
    let minX = 9, maxX = -1;
    for (const r of g) for (let x = 0; x < 8; x++) if (r[x]) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
    out.push(String.fromCharCode(code) + ':' + minX + '-' + maxX);
  }
  console.log('  ' + out.join('  '));
}
