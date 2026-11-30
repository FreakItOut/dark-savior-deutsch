// ssfindmap3.js — Die Map-Suche mit dem D15-Bit: 0x929E, 0x929F
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;

// Die Namen mit D15: 0x8000 | char# | pal<<12 → 0x329E: 0x929E (pal 1), 0xB29E (pal 3)...
for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
  for (let pal = 0; pal < 8; pal++) {
    const p0 = (0x329E | (pal << 12) | 0x8000) & 0xFFFF;
    const p1 = (0x329F | (pal << 12) | 0x8000) & 0xFFFF;
    const pat = [p0 & 0xFF, p0 >> 8, p1 & 0xFF, p1 >> 8];
    for (let i = 0; i + 8 <= 0x80000; i++) {
      if (ss[VRAM + i] === pat[0] && ss[VRAM + i + 1] === pat[1] &&
          ss[VRAM + i + 2] === pat[2] && ss[VRAM + i + 3] === pat[3]) {
        console.log('[' + label + '] Die Map! pal=' + pal + ' @VRAM+0x' + i.toString(16));
      }
    }
  }
}
