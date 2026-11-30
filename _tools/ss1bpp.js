// ss1bpp.js — Die Bitplanes @0x11B4C als 1bpp-8x8-Glyphen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

// 1bpp 8x8: pro Glyph 8 Bytes (1 B/Zeile)
function glyph8(base) {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let l = '';
    const b = E[base + y];
    for (let x = 0; x < 8; x++) l += (b & (0x80 >> x)) ? '#' : '.';
    rows.push(l);
  }
  return rows;
}
// Die ersten 24 Glyphen ab 0x11B4C + 0x11B4C+0x20 (nach dem Kopf)
for (const START of [0x11B4C, 0x11B4C + 0x20]) {
  console.log('\n=== Die 1bpp-Glyphen ab 0x' + START.toString(16) + ' (12 x 2) ===');
  for (let row = 0; row < 2; row++) {
    const gs = [];
    for (let t = 0; t < 12; t++) gs.push(glyph8(START + (row * 12 + t) * 8));
    for (let y = 0; y < 8; y++) console.log(gs.map(g => g[y]).join(' '));
    console.log('');
  }
}
