// sswhite.js — Der weisse Text: der Wert 0 = '#' (die Glyphen @0x653C0+idx*32)
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const IDX = 0x1E880;
const FONT = 0x653C0;

for (let band = 0; band < 4; band++) {
  console.log('\n=== Die Zeichen ' + band * 8 + '..' + (band * 8 + 7) + ' ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = 0; t < 8; t++) {
      const idx = ssB[VRAM + IDX + band * 8 + t];
      for (let x = 0; x < 8; x++) {
        const b = ssB[VRAM + FONT + idx * 32 + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? '#' : (nib === 0xf ? '.' : (nib <= 5 ? '+' : ' '));
      }
      line += '|';
    }
    console.log(line);
  }
}
