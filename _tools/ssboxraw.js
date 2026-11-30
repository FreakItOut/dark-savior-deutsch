// ssboxraw.js — Die Box-Roh-Namen @0x7C000 (die Zeilen 20-31) + die Glyph-Identifikation
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const MAP = 0x7C000;

console.log('=== Die Roh-Namen @0x7C000 (die Zeilen 20-30, die Zellen 14-60) ===');
for (let r = 20; r < 31; r++) {
  let h = '';
  for (let c = 14; c < 60; c++) {
    const v = ss[VRAM + MAP + (r * 64 + c) * 2] | (ss[VRAM + MAP + (r * 64 + c) * 2 + 1] << 8);
    h += v.toString(16).padStart(4, '0') + ' ';
  }
  console.log('r' + r + ': ' + h);
}

// Die Glyph-Identifikation: die ersten 10 distinct char#s der Box rendern
console.log('\n=== Die Glyphen der Box-Zeile 22 (die Zellen 18-30) ===');
function renderTile(charNo, label) {
  console.log(label + ' (char#' + charNo + ' @VRAM+0x' + (charNo * 32).toString(16) + '):');
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      row += nib === 0 ? '.' : (nib < 8 ? 'x' : '#');
    }
    console.log('  ' + row);
  }
}
for (let c = 18; c < 30; c++) {
  const v = ss[VRAM + MAP + (22 * 64 + c) * 2] | (ss[VRAM + MAP + (22 * 64 + c) * 2 + 1] << 8);
  const charNo = v & 0x3FF;
  renderTile(charNo, 'Zelle ' + c);
}
