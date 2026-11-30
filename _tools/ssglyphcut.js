// ssglyphcut.js — Die 13 Glyphen der Line 1 einzeln: "*: Though...."
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const B = VRAM + 0x653C0;
const BPR = 176;

// Die 13 chars @den px 64+8k, die Zeilen 0-7
function ch(nib) {
  if (nib === 0) return ' ';
  if (nib === 1) return '#';
  if (nib === 2) return '@';
  if (nib === 3) return '%';
  if (nib === 4) return '=';
  if (nib === 5) return '-';
  if (nib === 0xf) return '.';
  return '?';
}
for (let band = 0; band < 3; band++) {
  console.log('\n=== Die Zeichen ' + band * 5 + '..' + (band * 5 + 4) + ' ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let c = 0; c < 5; c++) {
      const px = 64 + (band * 5 + c) * 8;
      for (let x = 0; x < 8; x++) {
        const b = ssB[B + y * BPR + ((px + x) >> 1)];
        const nib = ((px + x) & 1) ? (b & 0xF) : (b >> 4);
        line += ch(nib);
      }
      line += '|';
    }
    console.log(line);
  }
}
