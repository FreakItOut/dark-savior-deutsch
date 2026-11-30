// ssbuf2.js — Der Text-Puffer @0x2D1B00+Offsets (und 0xDD100)
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Kandidaten-Basen
const bases = [0xD1B00, 0xDD100];
const offs = [0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA];
for (const base of bases) {
  console.log('\n=== Die Basis WRAM-L+0x' + base.toString(16) + ' (Saturn 0x' + (0x200000 + base).toString(16) + ') ===');
  for (const off of offs) {
    const fo = WRAML + base + off;
    let h1 = '', a1 = '';
    for (let k = 0; k < 48; k++) {
      const b = ss1[fo + k];
      h1 += b.toString(16).padStart(2, '0') + ' ';
      a1 += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +0x' + off.toString(16) + ': ' + a1);
    console.log('           ' + h1);
  }
}
