// ssdd.js — Die Region 0xDD100: die Werte in beiden States
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

console.log('=== 0xDD100-0xDD180 (State-0 | State-1) ===');
for (let o = 0xDD100; o < 0xDD180; o += 16) {
  let h0 = '', h1 = '', a1 = '', mark = '';
  for (let k = o; k < o + 16; k++) {
    const b0 = ss0[WRAML + k], b1 = ss1[WRAML + k];
    h0 += b0.toString(16).padStart(2, '0') + ' ';
    h1 += b1.toString(16).padStart(2, '0') + ' ';
    a1 += (b1 >= 32 && b1 < 127) ? String.fromCharCode(b1) : '.';
    mark += b0 === b1 ? '  ' : '^^';
  }
  console.log('+' + (o - 0xDD100).toString(16).padStart(3) + ': ' + h0 + ' | ' + h1);
  console.log('      ' + mark + ' ' + a1);
}
