// ssfont4.js — Der 2-Farb-Glyph-Scan mit KORREKTER VRAM-Basis 0x1c7cfa
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

// Die Text-Glyphen = die 4bpp-Tiles mit den 2 Farben (0 = transparent + 1 Farbe)
// Der Font = die vielen Tiles in Folge
const tiles = [];
for (let off = 0; off + 32 <= 0x80000; off += 32) {
  const cnt = new Array(16).fill(0);
  for (let k = 0; k < 32; k++) {
    cnt[ss[VRAM + off + k] >> 4]++;
    cnt[ss[VRAM + off + k] & 0xF]++;
  }
  const used = cnt.filter(c => c > 0).length;
  if (used === 2 && cnt[0] > 0) {
    const fill = 64 - cnt[0];
    if (fill >= 4 && fill <= 44) tiles.push(off);
  }
}
console.log('Die 2-Farb-Glyph-Kandidaten: ' + tiles.length);

// Die Runs >= 10 Tiles
const runs = [];
let st = -1, prev = -64;
for (const t of tiles) {
  if (t - prev === 32) prev = t;
  else { if (st >= 0 && prev + 32 - st >= 10 * 32) runs.push({ st, en: prev + 32 }); st = t; prev = t; }
}
if (st >= 0 && prev + 32 - st >= 10 * 32) runs.push({ st, en: prev + 32 });
console.log('Die Runs (>= 10 Tiles): ' + runs.length);
for (const r of runs) console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' = ' + ((r.en - r.st) / 32) + ' Tiles (char# ' + (r.st / 32) + '..' + (r.en / 32 - 1) + ')');
