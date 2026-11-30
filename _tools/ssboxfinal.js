// ssboxfinal.js — Die Box mit der richtigen Formel rendern: char# = 0x2600 + page*0x100 + glyph
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;
const MAP = 0x7C000;

// Die Map: die Zeilen 18-27, die Zellen 14-54
for (let part = 0; part < 3; part++) {
  const c0 = 14 + part * 14, c1 = Math.min(14 + (part + 1) * 14, 55);
  console.log('\n=== Der Box-Teil ' + part + ' (die Zellen ' + c0 + '..' + (c1 - 1) + ') ===');
  for (let r = 18; r < 28; r++) {
    for (let iy = 0; iy < 8; iy++) {
      let line = '';
      for (let c = c0; c < c1; c++) {
        const o = VRAM + MAP + (r * 64 + c) * 2;
        const name = ss[o] | (ss[o + 1] << 8);
        // [page][glyph] = BE: page = name>>8, glyph = name&0xFF
        const page = (name >> 8) & 0xFF, glyph = name & 0xFF;
        const charNo = 0x2600 + page * 0x100 + glyph;
        const ix = c % 8, dummy = ix; // das ix = die Zelle-px (die Zelle = 8 px breit)
        const b = ss[VRAM + charNo * 32 + iy * 4 + ((c % 8) >> 1)];
        const nib = ((c % 8) & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? '#' : (nib <= 2 ? '+' : (nib <= 5 ? '-' : '.'));
      }
      console.log(line);
    }
  }
}
