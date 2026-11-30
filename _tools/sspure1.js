// sspure1.js — Nur die Wert-1-Nibbles = der reine weisse Text
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

for (const [off, label] of [[0x6EA, 'y=14'], [0x872, 'y=15'], [0xA16, 'y=16']]) {
  console.log('\n=== ' + label + ' ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let k = 0; k < 156; k++) {
      const b = ss[WRAML + BASE + off + row * 156 + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        line += nib === 1 ? '#' : ' ';
      }
    }
    console.log(line);
  }
}
