// r381a.js — Wie sehen die vorhandenen Punkte im Font aus? (i, j, :, ;, !, ?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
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
for (const f of FONTS) {
  console.log('\n===== ' + f.name);
  for (const code of [0x69, 0x6a, 0x3a, 0x3b, 0x21, 0x3f]) {
    const g = glyph(f, code);
    console.log('\n  ' + JSON.stringify(String.fromCharCode(code)) + ' (0x' + code.toString(16) + ')');
    for (const r of g) console.log('    ' + r.map((v) => (v ? '#' : '.')).join(''));
  }
}
