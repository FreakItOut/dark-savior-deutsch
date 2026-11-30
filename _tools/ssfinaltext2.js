// ssfinaltext2.js — DER DIALOGTEXT: die Line @0xD1B00+0x6EA als Pixel
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die Zeile = 39 chars x 8 px @4bpp = 156 B/row, 8 rows
for (const [off, label] of [[0x6EA, 'Die Zeile y=14'], [0x872, 'Die Zeile y=15'], [0xA16, 'Die Zeile y=16']]) {
  console.log('\n=== ' + label + ' @+0x' + off.toString(16) + ' ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let k = 0; k < 156; k++) {
      const b = ss[WRAML + BASE + off + row * 156 + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '-')));
      }
    }
    console.log(line);
  }
}
