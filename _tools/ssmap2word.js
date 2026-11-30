// ssmap2word.js — Die Map als 2-Word-Namen: char# = word1 & 0x7FFF
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;
const MAP = 0x7C000;

// Die Zeilen 18-27, die Zellen 14-54: das 32-B-Zelle = [word1][word2]
// char# = word1 & 0x7FFF; die Tile @VRAM+char#*32
for (let part = 0; part < 3; part++) {
  const c0 = 14 + part * 14, c1 = Math.min(14 + (part + 1) * 14, 55);
  console.log('\n=== Teil ' + part + ' ===');
  for (let r = 18; r < 28; r++) {
    for (let iy = 0; iy < 8; iy++) {
      let line = '';
      for (let c = c0; c < c1; c++) {
        const o = VRAM + MAP + (r * 64 + c) * 4;
        const w1 = ssB[o] | (ssB[o + 1] << 8);
        const charNo = w1 & 0x7FFF;
        const ch = ssB[VRAM + MAP + (r * 64 + c) * 4] | (ssB[VRAM + MAP + (r * 64 + c) * 4 + 1] << 8);
        const chA = ssA[VRAM + MAP + (r * 64 + c) * 4] | (ssA[VRAM + MAP + (r * 64 + c) * 4 + 1] << 8);
        for (let ix = 0; ix < 8; ix++) {
          const b = ssB[VRAM + charNo * 32 + iy * 4 + (ix >> 1)];
          const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
          line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
        }
      }
      console.log(line);
    }
  }
}
