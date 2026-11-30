// ssband.js — Die Tiles als Band-Bitmap: 39 Tiles (312 px) pro Zeile
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VDP2 = 0x1c7bd6;
const VRAM = VDP2 + 0x124;

// Die Region 0x653C0-0x67600 = 274 Tiles; 39 pro Zeile = 7 Zeilenpaare
const T0 = 0x653C0;
for (let pair = 0; pair < 4; pair++) {
  console.log('\n=== Das Band-Paar ' + pair + ' (die Tiles ' + pair * 78 + '..' + (pair * 78 + 77) + ') ===');
  for (let half = 0; half < 2; half++) {
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (let t = 0; t < 39; t++) {
        const tileIdx = pair * 78 + half * 39 + t;
        if (T0 + tileIdx * 32 + 32 > VRAM + 0x80000) break;
        for (let x = 0; x < 8; x++) {
          const b = ssB[VRAM + T0 + tileIdx * 32 - T0 + y * 4 + (x >> 1) + T0 - T0];
          const bb = ssB[VRAM + (T0 + tileIdx * 32) + y * 4 + (x >> 1)];
          const nib = (x & 1) ? (bb & 0xF) : (bb >> 4);
          line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
        }
      }
      console.log(line);
    }
    console.log('---');
  }
}
