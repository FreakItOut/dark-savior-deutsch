// sschanged.js — Die veraenderten Bytes + ihre Werte in beiden States
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// +0x6D0-0x720: beide States nebeneinander
console.log('=== +0x6D0-0x720 (State-0 | State-1) ===');
for (let o = 0x6D0; o < 0x720; o += 16) {
  let h0 = '', h1 = '', mark = '';
  for (let k = o; k < o + 16; k++) {
    const b0 = ss0[WRAML + BASE + k], b1 = ss1[WRAML + BASE + k];
    h0 += b0.toString(16).padStart(2, '0') + ' ';
    h1 += b1.toString(16).padStart(2, '0') + ' ';
    mark += b0 === b1 ? '  ' : '^^';
  }
  console.log('+' + o.toString(16) + ': ' + h0 + ' | ' + h1);
  console.log('        ' + mark);
}
