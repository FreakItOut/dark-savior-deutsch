// sshires.js — Der Text bei 2x-Aufloesung: die 160-B-Zeilen, die Werte 3-E
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Box = 320 px breit = 160 B/row; die Region 0xDD100+; die Werte 3-E = der Text
console.log('=== Der Text @0xDD100 (die 160-B-Zeilen, die Werte 3-14 = #) ===');
for (let row = 0; row < 48; row++) {
  const o = 0xDD100 + row * 160;
  let line = '';
  for (let k = 0; k < 160; k++) {
    const b = ss[WRAML + o + k];
    for (const nib of [(b >> 4), (b & 0xF)]) {
      line += (nib >= 3 && nib <= 14) ? '#' : ' ';
    }
  }
  console.log(String(row).padStart(2) + '| ' + line);
}
