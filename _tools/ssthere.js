// ssthere.js — DER TEXT: die Werte 3-E = die Textpixel!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

console.log('=== Der Dialogtext @0xDD100 (die Werte 3-E = #) ===');
for (let row = 12; row < 60; row++) {
  const o = 0xDD100 + row * 0x80;
  let line = '';
  for (let k = 0; k < 0x80; k++) {
    const b = ss[WRAML + o + k];
    for (const nib of [(b >> 4), (b & 0xF)]) {
      line += (nib >= 3 && nib <= 14) ? '#' : ' ';
    }
  }
  console.log(line);
}
