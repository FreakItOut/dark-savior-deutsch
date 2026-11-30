// sszerofind.js — Die 0-Nibble-Dichte im Dialog-Puffer finden
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die 32-B-Fenster mit den vielen 0-Nibbles
console.log('=== Die 0-reichen Fenster (>= 20 Null-Nibbles) ===');
const spots = [];
for (let off = 0; off + 32 <= 0x1400; off += 32) {
  let z = 0;
  for (let k = 0; k < 32; k++) {
    const b = ss[WRAML + BASE + off + k];
    z += (b >> 4 === 0 ? 1 : 0) + ((b & 0xF) === 0 ? 1 : 0);
  }
  if (z >= 20) spots.push({ off, z });
}
console.log('Die Funde: ' + spots.length);
for (const s of spots.slice(0, 40)) console.log('  +0x' + s.off.toString(16) + ': ' + s.z + ' Nullen');
