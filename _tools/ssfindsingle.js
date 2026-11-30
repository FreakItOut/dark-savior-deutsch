// ssfindsingle.js — Die Einzel-Suche: der Name 0x329E mit allen Varianten im VRAM
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;

// 0x329E mit: D15 (0x8000), pal (0-7 << 12) → 0x329E, 0x429E, 0x829E, 0x929E, ...
for (let v = 0; v < 32; v++) {
  const name = (0x329E | ((v & 7) << 12) | (v >= 8 ? 0x8000 : 0)) & 0xFFFF;
  const lo = name & 0xFF, hi = name >> 8;
  const hits = [];
  for (let i = 0; i + 2 <= 0x80000; i++) {
    if (ssB[VRAM + i] === lo && ssB[VRAM + i + 1] === hi) hits.push(i);
  }
  if (hits.length) {
    console.log('Der Name 0x' + name.toString(16) + ': ' + hits.length + ' Treffer @VRAM+0x' + hits.slice(0, 6).map(h => h.toString(16)).join(', 0x'));
  }
}
