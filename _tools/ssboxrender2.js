// ssboxrender2.js — Die Box korrekt als Pixel rendern: char# = 0x2887 + R + C*8
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

// Die Box = 41 Cols × 8 Rows à 8x8 px = 328 × 64 px
const COLS = 41, ROWS = 8;
for (let part = 0; part < 3; part++) {
  const px0 = part * 110, px1 = Math.min((part + 1) * 110, COLS * 8);
  console.log('\n=== Der Box-Teil ' + part + ' (px ' + px0 + '..' + px1 + ') ===');
  for (let py = 0; py < ROWS * 8; py++) {
    let line = '';
    for (let px = px0; px < px1; px++) {
      const tc = Math.floor(px / 8), tr = Math.floor(py / 8);
      const charNo = 0x2887 + tr + tc * 8;
      const ix = px % 8, iy = py % 8;
      const b = ss[VRAM + charNo * 32 + iy * 4 + (ix >> 1)];
      const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
      line += nib === 0 ? '#' : (nib <= 2 ? '+' : (nib <= 5 ? '-' : '.'));
    }
    console.log(line);
  }
}
