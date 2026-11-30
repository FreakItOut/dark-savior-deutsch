// ssfontscan.js — Die Font-Tabelle finden: der Scan nach den Glyph-Regionen
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const IDX = 0x1E880;

// Die Indizes: 185, 187, 187, 187, 186, 186, 186, 186, 185, 186, 185, 186, 180
// Der Text = "*: Though...." — die Glyph-Region = da, wo die 13 Tiles die
// FORMEN der Zeichen haben!
// Der Scan: die Tile-Basen B; das Render der 13 Tiles @B+idx*32; die
// Bewertung: die Dichte der Nicht-Null-Nibbles (die Glyphen = 20-50% Tinte)
for (const B of [0x653C0, 0x60000, 0x61000, 0x62000, 0x63000, 0x64000, 0x65000, 0x66000, 0x67000, 0x68000, 0x69000, 0x6A000, 0x6B000, 0x6C000, 0x6D000, 0x6E000, 0x6F000, 0x70000, 0x71000, 0x72000, 0x73000, 0x74000, 0x75000, 0x76000, 0x77000, 0x78000]) {
  // Die 13 Tiles @B + idx*32 rendern; die Tinte zaehlen (die Nibbles 1-5)
  let ink = 0, tot = 0;
  const idxs = [185, 187, 187, 187, 186, 186, 186, 186, 185, 186, 185, 186, 180];
  for (const idx of idxs) {
    for (let k = 0; k < 32; k++) {
      const b = ssB[VRAM + B + idx * 32 + k];
      const n0 = b >> 4, n1 = b & 0xF;
      if (n0 >= 1 && n0 <= 5) ink++;
      if (n1 >= 1 && n1 <= 5) ink++;
      tot += 2;
    }
  }
  const pct = (ink / tot * 100).toFixed(1);
  if (ink > 100) console.log('Die Basis 0x' + B.toString(16) + ': die Tinte ' + ink + '/' + tot + ' (' + pct + '%)');
}
