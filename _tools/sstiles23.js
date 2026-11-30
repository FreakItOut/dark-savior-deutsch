// sstiles23.js — Die veraenderten VDP2-Tiles @0x653C0: DIE GLYPHEN!
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VDP2 = 0x1c7bd6;
const VRAM = VDP2 + 0x124;

// Die veraenderten Tiles in 0x653C0-0x67500 finden
console.log('=== Die veraenderten Tiles (die 32-B, >= 8 geaenderte Nibbles) ===');
const changedTiles = [];
for (let t = 0x653C0; t + 32 <= 0x67600; t += 32) {
  let ch = 0;
  for (let k = 0; k < 32; k++) if (ssA[VRAM + t + k] !== ssB[VRAM + t + k]) ch++;
  if (ch >= 8) changedTiles.push(t);
}
console.log('Die Anzahl: ' + changedTiles.length);
console.log('Die Lagen: ' + changedTiles.map(t => '0x' + t.toString(16)).join(' '));

// Die ersten 24 veraenderten Tiles rendern (4 nebeneinander)
for (let band = 0; band < Math.min(6, Math.ceil(changedTiles.length / 4)); band++) {
  console.log('\n--- Die Tiles ' + band * 4 + '..' + (band * 4 + 3) + ' ---');
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = band * 4; t < Math.min(band * 4 + 4, changedTiles.length); t++) {
      const off = VRAM + changedTiles[t];
      for (let x = 0; x < 8; x++) {
        const b = ssB[off + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
      }
      line += '|';
    }
    console.log(line);
  }
}
