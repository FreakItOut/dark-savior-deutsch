// sslayers.js — Der Ebenen-Render: alle 16 Wert-Ebenen der Box-Region
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Region 0xDD100-0xDE000, die Zeilen 12-59; der Wert k = '#'
for (let v = 0; v < 16; v++) {
  let count = 0;
  const rows = [];
  for (let row = 12; row < 60; row++) {
    const o = 0xDD100 + row * 0x80;
    let line = '';
    for (let k = 0; k < 0x80; k++) {
      const b = ss[WRAML + o + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        if (nib === v) { line += '#'; count++; } else line += ' ';
      }
    }
    rows.push(line);
  }
  if (count > 100) {
    console.log('\n=== Der Wert ' + v + ' (' + count + ' Pixel) ===');
    for (const r of rows) console.log(r);
  }
}
