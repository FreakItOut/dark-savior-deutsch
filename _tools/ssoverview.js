// ssoverview.js — Die Region 0xDD100-0xDF000 als Art-Übersicht
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// 0x80 B = 256 px pro Zeile, die Region 0xDD100-0xDF000 = 0x1F00 B = 62 Zeilen
console.log('=== Die Uebersicht 0xDD100-0xDF000 (256 px/Zeile, 0=. 1=+ 2=- f= ) ===');
for (let row = 0; row < 62; row++) {
  const o = 0xDD100 + row * 0x80;
  let line = '';
  for (let k = 0; k < 0x80; k++) {
    const b = ss[WRAML + o + k];
    for (const nib of [(b >> 4), (b & 0xF)]) {
      line += nib === 0 ? '.' : (nib === 1 ? '+' : (nib === 2 ? '-' : (nib === 0xf ? ' ' : '?')));
    }
  }
  console.log(String(row).padStart(2) + '| ' + line);
}
