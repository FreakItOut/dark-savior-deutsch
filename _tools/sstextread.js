// sstextread.js — Der Dialogtext lesbar: das Interieur invertiert rendern
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;
const MAP = 0x7C000;

// Das Interieur: die Zeilen 19-26, die Zellen 15-53
// Die Invertierung: 0 = '.' (der Hintergrund), 1-2 = '#' (der Text-Kern), 3-5 = '+', sonst ' '
for (let part = 0; part < 3; part++) {
  const c0 = 15 + part * 13, c1 = Math.min(15 + (part + 1) * 13, 54);
  console.log('\n=== Das Text-Interieur Teil ' + part + ' ===');
  for (let r = 19; r < 27; r++) {
    for (let iy = 0; iy < 8; iy++) {
      let line = '';
      for (let c = c0; c < c1; c++) {
        const o = VRAM + MAP + (r * 64 + c) * 2;
        const name = ss[o] | (ss[o + 1] << 8);
        const page = (name >> 8) & 0xFF, glyph = name & 0xFF;
        const charNo = 0x2600 + page * 0x100 + glyph;
        for (let ix = 0; ix < 8; ix++) {
          const b = ss[VRAM + charNo * 32 + iy * 4 + (ix >> 1)];
          const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
          line += nib === 0 ? '.' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : ' '));
        }
      }
      console.log(line);
    }
  }
}
