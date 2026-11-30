// ssreadfinal.js — DER FINALE RENDER: die Line @+0x6EA beide States
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

function renderLine(ss, off, label) {
  console.log('\n=== ' + label + ' (+0x' + off.toString(16) + ') ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let k = 0; k < 156; k++) {
      const b = ss[WRAML + BASE + off + row * 156 + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        // 0 = Weiss (der Text!), 1-2 = die Schatten, f = transparent, 3-5 = die Mitte
        line += nib === 0 ? '#' : (nib <= 2 ? '+' : (nib <= 5 ? '-' : ' '));
      }
    }
    console.log(line);
  }
}
renderLine(ss1, 0x6EA, 'State-1');
renderLine(ss0, 0x6EA, 'State-0');
