// sschars.js — Die Bytes = die Glyphen-IDs: je 4 = eine 16x16-Zeichen
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const IDX = 0x1E880;
const FONT = 0x653C0;

for (let band = 0; band < 3; band++) {
  console.log('\n=== Die Zeichen ' + band * 6 + '..' + (band * 6 + 5) + ' ===');
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (let c = 0; c < 6; c++) {
      for (let q = 0; q < 2; q++) { // die 2 Tiles pro Zeile (TL/TR oder BL/BR)
        const idx = ssB[VRAM + IDX + (band * 6 + c) * 4 + (y < 8 ? 0 : 1) * 2 + q];
        const ty = y % 8;
        for (let x = 0; x < 8; x++) {
          const b = ssB[VRAM + FONT + idx * 32 + ty * 4 + (x >> 1)];
          const nib = (x & 1) ? (b & 0xF) : (b >> 4);
          line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
        }
      }
      line += '|';
    }
    console.log(line);
  }
}
