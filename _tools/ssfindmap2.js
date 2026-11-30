// ssfindmap2.js — Die Map-Suche: die konsekutiven Namen [0x329E, 0x329F, 0x32A0]
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;

// Die Suche in beiden States: [0x329E, 0x329F] + [0x32A0, 0x32A1] mit dem pal
for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
  for (let pal = 0; pal < 16; pal++) {
    const p0 = (0x329E | (pal << 12)) & 0xFFFF;
    const p1 = (0x329F | (pal << 12)) & 0xFFFF;
    const pat = [p0 & 0xFF, p0 >> 8, p1 & 0xFF, p1 >> 8];
    for (let i = 0; i + 8 <= 0x80000; i++) {
      if (ss[VRAM + i] === pat[0] && ss[VRAM + i + 1] === pat[1] &&
          ss[VRAM + i + 2] === pat[2] && ss[VRAM + i + 3] === pat[3]) {
        console.log('[' + label + '] Die Map: pal=' + pal + ' @VRAM+0x' + i.toString(16));
      }
    }
  }
}
// Auch ohne die Palette-Maske: die rohen Werte 0x329E/0x329F im GANZEN State
console.log('\nDie rohe Suche im ganzen State (0x9E 32 9F 32):');
const pat2 = [0x9E, 0x32, 0x9F, 0x32];
for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
  for (let i = 0; i + 4 <= ss.length; i++) {
    if (ss[i] === pat2[0] && ss[i + 1] === pat2[1] && ss[i + 2] === pat2[2] && ss[i + 3] === pat2[3]) {
      console.log('[' + label + '] @0x' + i.toString(16));
      if (i > 0x900000) break;
    }
  }
}
