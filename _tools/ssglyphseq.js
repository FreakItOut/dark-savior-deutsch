// ssglyphseq.js — Die 174 veraenderten Tiles als 16x16-Glyphen-Sequenz
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VDP2 = 0x1c7bd6;
const VRAM = VDP2 + 0x124;

// Die veraenderten Tiles
const changedTiles = [];
for (let t = 0x653C0; t + 32 <= 0x67600; t += 32) {
  let ch = 0;
  for (let k = 0; k < 32; k++) if (ssA[VRAM + t + k] !== ssB[VRAM + t + k]) ch++;
  if (ch >= 8) changedTiles.push(t);
}

// Die Glyphen = die Gruppen von 4 Tiles [TL,TR,BL,BR]; 8 Glyphen pro Zeile
const glyphs = Math.floor(changedTiles.length / 4);
for (let band = 0; band < Math.ceil(glyphs / 8); band++) {
  console.log('\n=== Die Glyphen ' + band * 8 + '..' + Math.min(band * 8 + 7, glyphs - 1) + ' ===');
  const gg = [];
  for (let g = band * 8; g < Math.min(band * 8 + 8, glyphs); g++) {
    gg.push(changedTiles.slice(g * 4, g * 4 + 4));
  }
  // Die 16 Zeilen: die rows 0-7 = TL/TR, die rows 8-15 = BL/BR
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (const tiles of gg) {
      for (let x = 0; x < 16; x++) {
        const t = tiles[Math.floor(y / 8) * 2 + Math.floor(x / 8)];
        const iy = y % 8, ix = x % 8;
        const b = ssB[VRAM + t + iy * 4 + (ix >> 1)];
        const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
        line += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
      }
      line += '|';
    }
    console.log(line);
  }
}
