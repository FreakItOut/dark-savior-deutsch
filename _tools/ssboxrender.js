// ssboxrender.js — Die Box-Tile-Region 0x2880..0x29C8 als Pixel-ASCII-Art
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

// Die Tiles 0x2880..0x29C7 = 328 Tiles = 8 Zeilen à 41 Spalten
// Das Rendering: die 64 px hohen, 328 px breiten Box in 4 horizontalen Streifen
function tileArt(charNo) {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      // 0 = Weiß (die CRAM-Ramp!), die anderen = dunkler
      row += nib === 0 ? '#' : (nib <= 2 ? '+' : (nib <= 5 ? '-' : '.'));
    }
    rows.push(row);
  }
  return rows;
}

for (let band = 0; band < 4; band++) {
  const c0 = band * 10; // die 10 Spalten pro Streifen
  console.log('\n=== Der Streifen ' + band + ' (die Spalten ' + c0 + '..' + (c0 + 9) + ' der Box) ===');
  for (let row = 0; row < 8; row++) {
    let line = '';
    for (let c = 0; c < 10; c++) {
      const charNo = 0x2880 + row + c * 8;
      const art = tileArt(charNo);
      line += art[row];
    }
    console.log(line);
  }
}
