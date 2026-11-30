// ssfindmap.js — Die Text-Layer-Map finden: die Suche nach den char#-Sequenzen
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;

// Die gesuchten char#s: 0x329E = 12958 (die erste geaenderte Tile), 0x32A1 = 12961
// Die Suche: das u16-Paar [0x329E + pal<<12, 0x32A1 + pal<<12] mit dem pal 0-15
for (let pal = 0; pal < 16; pal++) {
  const p0 = (0x329E | (pal << 12)) & 0xFFFF;
  const p1 = (0x32A1 | (pal << 12)) & 0xFFFF;
  const pat = [p0 & 0xFF, p0 >> 8, p1 & 0xFF, p1 >> 8];
  for (let i = 0; i + 4 <= 0x80000; i++) {
    if (ssB[VRAM + i] === pat[0] && ssB[VRAM + i + 1] === pat[1] &&
        ssB[VRAM + i + 2] === pat[2] && ssB[VRAM + i + 3] === pat[3]) {
      console.log('Die Map-Kandidatin: pal=' + pal + ' @VRAM+0x' + i.toString(16));
    }
  }
}
// Auch State-A (die Seite 1 = die anderen Tiles!)
for (let pal = 0; pal < 16; pal++) {
  const p0 = (0x329E | (pal << 12)) & 0xFFFF;
  const p1 = (0x32A1 | (pal << 12)) & 0xFFFF;
  const pat = [p0 & 0xFF, p0 >> 8, p1 & 0xFF, p1 >> 8];
  for (let i = 0; i + 4 <= 0x80000; i++) {
    if (ssA[VRAM + i] === pat[0] && ssA[VRAM + i + 1] === pat[1] &&
        ssA[VRAM + i + 2] === pat[2] && ssA[VRAM + i + 3] === pat[3]) {
      console.log('[State-A] Die Map-Kandidatin: pal=' + pal + ' @VRAM+0x' + i.toString(16));
    }
  }
}
