// ssdd80.js — Die Region 0xDD800 als Nibble-Art (0 = der weisse Text!)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

console.log('=== 0xDD800-0xDD880 als Nibble-Art (0=#, 1=+, f=.) ===');
for (let o = 0xDD800; o < 0xDD880; o += 16) {
  let line = '';
  for (let k = o; k < o + 16; k++) {
    const b = ss[WRAML + k];
    for (const nib of [(b >> 4), (b & 0xF)]) {
      line += nib === 0 ? '#' : (nib === 1 ? '+' : (nib === 2 ? '-' : ' '));
    }
  }
  console.log((o - 0xDD800).toString(16).padStart(3) + '| ' + line);
}
