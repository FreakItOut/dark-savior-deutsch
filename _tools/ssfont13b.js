// ssfont13b.js — Die 13 Tiles @0x60000 und 0x62000 rendern
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const idxs = [185, 187, 187, 187, 186, 186, 186, 186, 185, 186, 185, 186, 180];

for (const B of [0x60000, 0x62000]) {
  console.log('\n=== Die Basis 0x' + B.toString(16) + ' ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (const idx of idxs) {
      for (let x = 0; x < 8; x++) {
        const b = ssB[VRAM + B + idx * 32 + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
      }
      line += '|';
    }
    console.log(line);
  }
}
