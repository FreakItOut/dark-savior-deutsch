// ss51540.js — Der Text-Test: V1-VRAM+0x51540 als 4bpp-Tiles
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const V1 = 0x107b96;

// Die Region 0x51540-0x52680: die Tiles als 8x8, 6 nebeneinander
for (let band = 0; band < 6; band++) {
  console.log('\n=== Die Tiles ' + band * 6 + '..' + (band * 6 + 5) + ' ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = 0; t < 6; t++) {
      const off = 0x51540 + (band * 6 + t) * 32;
      if (off + 32 > 0x52680) break;
      for (let x = 0; x < 8; x++) {
        const b = ssB[V1 + off + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
      }
      line += '|';
    }
    console.log(line);
  }
}
