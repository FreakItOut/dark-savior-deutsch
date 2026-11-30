// ssrenderline.js — Die Text-Zeile @0xD1B00+0x872 als 4bpp-Pixel rendern
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Zeile: 39 chars x 8 px @4bpp = 156 Bytes
const lineOff = 0xD1B00 + 0x872;
console.log('=== Die Zeile @WRAM-L+0x' + lineOff.toString(16) + ' (156 B = 312 px, 8 Zeilen) ===');
for (let row = 0; row < 8; row++) {
  let line = '';
  for (let k = 0; k < 156; k++) {
    const b = ss[WRAML + lineOff + row * 156 + k];
    for (const nib of [(b >> 4), (b & 0xF)]) {
      line += nib === 0 ? '.' : (nib === 0xf ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : '-')));
    }
  }
  console.log(line);
}
