// ssindices.js — Die Bytes @0x1E880 als Glyphen-Indizes → die Tiles → DER TEXT?
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const IDX = 0x1E880;
const FONT = 0x653C0; // die Glyph-Tiles

// Die Bytes = die Indizes; das Glyph k = die Tile @FONT + k*32?? ODER
// die Tiles @0x653C0 = die Sequenz; der Index = der Offset in der Sequenz!
// Test: der Index i → die Tile @FONT + i*32
for (let band = 0; band < 5; band++) {
  console.log('\n=== Die Indizes ' + band * 8 + '..' + (band * 8 + 7) + ' ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = 0; t < 8; t++) {
      const idx = ssB[VRAM + IDX + band * 8 + t];
      const tileOff = FONT + idx * 32;
      for (let x = 0; x < 8; x++) {
        const b = ssB[VRAM + tileOff + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
      }
      line += '|';
    }
    console.log(line);
  }
}
