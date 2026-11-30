// ssart.js — Die Region @0x7C000 direkt als Glyph-Art (die Nibble-Art, 352 breit)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const BPR = 176; // 352 px 4bpp

// Die Zeilen 0-20 als die Nibble-Art
for (let y = 0; y < 20; y++) {
  let row = '';
  for (let x = 0; x < 176; x++) {
    const b = ss[VRAM + 0x7C000 + y * BPR + x];
    const hi = b >> 4, lo = b & 0xF;
    // Die kompakte Deutung: 0 = ., die anderen = die Hex-Zeichen
    row += (hi === 0 ? '.' : hi.toString(16)) + (lo === 0 ? '.' : lo.toString(16));
  }
  console.log(String(y).padStart(3) + '| ' + row.slice(0, 200));
}
console.log('\n... und die Zeilen 95-135 (die Dialog-Region im Screenshot):');
for (let y = 95; y < 135; y++) {
  let row = '';
  for (let x = 0; x < 176; x++) {
    const b = ss[VRAM + 0x7C000 + y * BPR + x];
    const hi = b >> 4, lo = b & 0xF;
    row += (hi === 0 ? '.' : hi.toString(16)) + (lo === 0 ? '.' : lo.toString(16));
  }
  console.log(String(y).padStart(3) + '| ' + row.slice(0, 200));
}
