// ssdiffview.js — Die geänderten Tiles (0x2808-0x2988) direkt rendern
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7cfa;

// Die Tiles 0x2808.. in 4er-Zeilen rendern (jede Tile = 8x8)
for (let band = 0; band < 4; band++) {
  console.log('\n=== Die Tiles ' + (0x2808 + band * 4) + '..' + (0x2808 + band * 4 + 3) + ' (State-1) ===');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = 0; t < 4; t++) {
      const charNo = 0x2808 + band * 4 + t;
      for (let x = 0; x < 8; x++) {
        const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : '.'));
      }
      line += '|';
    }
    console.log(line);
  }
}
