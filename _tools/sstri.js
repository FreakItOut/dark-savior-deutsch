// sstri.js — Der dreieckige Puffer: die Line @0x6EA = 14 rows x 28 B
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die Zeile y = y rows x 28 B; die 6 Zeilen der Tabelle
const lines = [[14, 0x6EA], [15, 0x872], [16, 0xA16], [12, 0xBD6], [14, 0xCAE], [14, 0xDAA]];
for (const [y, off] of lines) {
  console.log('\n=== Die Zeile y=' + y + ' @+0x' + off.toString(16) + ' (' + y + ' rows x 28 B) ===');
  for (let row = 0; row < y; row++) {
    let line = '';
    for (let k = 0; k < 28; k++) {
      const b = ss[WRAML + BASE + off + row * 28 + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        line += nib === 1 ? '#' : (nib === 2 ? '+' : (nib === 0 ? '@' : ' '));
      }
    }
    console.log(line);
  }
}
