// ssfontrender.js — Die Font-Kandidaten: 0x1FC4 + 0x11B4C als 4bpp-Tiles
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

function tile4(base) {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let l = '';
    for (let x = 0; x < 8; x++) {
      const b = E[base + y * 4 + (x >> 1)];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      l += n === 0 ? '.' : n >= 0xE ? '#' : (n >= 8 ? '+' : '*');
    }
    rows.push(l);
  }
  return rows;
}
// 16 Tiles pro Reihe, 4 Reihen ab 0x1FC4
const START = 0x1FC4;
console.log('=== Die 4bpp-Tiles ab 0x1FC4 (16 x 4) ===');
for (let row = 0; row < 4; row++) {
  const tiles = [];
  for (let t = 0; t < 16; t++) tiles.push(tile4(START + (row * 16 + t) * 32));
  for (let y = 0; y < 8; y++) console.log(tiles.map(tt => tt[y]).join(' '));
  console.log('');
}
