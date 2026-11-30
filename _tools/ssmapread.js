// ssmapread.js — Die Map @0x1E896 mit dem Stride 0x202: DER TEXT!
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const MAP = 0x1E896;
const STRIDE = 0x202;

// Die 4 Zeilen: die Namen → die char# (name&0xFFF + 0x3000) → die Tiles
for (let line = 0; line < 4; line++) {
  const mo = MAP + line * STRIDE;
  console.log('\n=== Die Zeile ' + (line + 1) + ' @0x' + mo.toString(16) + ' ===');
  // Die 39 chars: die 16x16 = die 2x2 Tiles: [TL,TR] = die names c*2, c*2+1??
  // Test: die Namen sequenziell, die 2 pro char (die 16 px breit)
  for (let half = 0; half < 2; half++) {
    for (let y = 0; y < 8; y++) {
      let line2 = '';
      for (let c = 0; c < 39; c++) {
        for (let th = 0; th < 2; th++) {
          const nameOff = mo + half * 0x101 + c * 4 + th * 2; // der Test: die 2-Word-Zellen?
          const name = ssB[VRAM + nameOff] | (ssB[VRAM + nameOff + 1] << 8);
          const charNo = (name & 0xFFF) + 0x3000;
          for (let ix = 0; ix < 8; ix++) {
            const b = ssB[VRAM + charNo * 32 + y * 4 + (ix >> 1)];
            const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
            line2 += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
          }
        }
      }
      console.log(line2);
    }
    console.log('--- (die Haelfte ' + half + ') ---');
  }
}
