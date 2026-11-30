// sspeek.js — Die Inhalte @0x51000 und 0x53000 als Tiles und als 8-B-Strips
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

for (const base of [0x51000, 0x53000]) {
  console.log('\n=== @VRAM+0x' + base.toString(16) + ' (0x100 B) ===');
  for (let o = 0; o < 0x100; o += 32) {
    const bytes = [...ss.slice(VRAM + base + o, VRAM + base + o + 32)];
    console.log('Tile +' + (o / 32) + ' (0x' + ((base + o) / 32).toString(16) + '):');
    for (let y = 0; y < 8; y++) {
      let row = '';
      for (let x = 0; x < 8; x++) {
        const b = bytes[y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        row += nib === 0 ? '.' : (nib === 8 ? ' ' : nib.toString(16));
      }
      console.log('   ' + row);
    }
  }
}
