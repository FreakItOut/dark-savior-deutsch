// ssreadwhite.js — Der weisse Text: 1 = '#' (Weiss), 2 = '+' (Schatten)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die Line @+0x6EA: die 8 rows; die Breite = 156 B? Oder 49 B (392/8)?
// Test: die 156-B-Zeilen
for (const [off, label] of [[0x6EA, 'y=14'], [0x872, 'y=15'], [0xA16, 'y=16']]) {
  console.log('\n=== ' + label + ' @+0x' + off.toString(16) + ' (die 156-B-Zeilen, 1=# 2=+) ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let k = 0; k < 156; k++) {
      const b = ss[WRAML + BASE + off + row * 156 + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        line += nib === 1 ? '#' : (nib === 2 ? '+' : ' ');
      }
    }
    console.log(line);
  }
}
