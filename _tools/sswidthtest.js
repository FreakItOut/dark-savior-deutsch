// sswidthtest.js — Der Zeilenbreiten-Test: 49/28/98/156 B @0x6EA
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die Breite testen: die Zeile @+0x6EA mit 8 rows der Breite W
for (const W of [49, 98, 78, 196]) {
  console.log('\n=== Die Breite ' + W + ' B (' + W * 2 + ' px), 8 rows, nur 1=# ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let k = 0; k < W; k++) {
      const b = ss[WRAML + BASE + 0x6EA + row * W + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        line += nib === 1 ? '#' : (nib === 2 ? '+' : ' ');
      }
    }
    console.log(line);
  }
}
