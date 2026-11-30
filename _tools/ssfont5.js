// ssfont5.js — Die Text-Glyphen: 4bpp-Tiles mit der AA-Ramp (Farben 0-5 + die Transparenz)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

// Der Kandidat: die Tile mit den Farben ⊆ {T, 0,1,2,3,4,5}, T = die Transparenz (6-15)
// und cnt[0] >= 2 (die weißen Pixel vorhanden)
const tiles = [];
for (let off = 0; off + 32 <= 0x80000; off += 32) {
  const cnt = new Array(16).fill(0);
  for (let k = 0; k < 32; k++) {
    cnt[ss[VRAM + off + k] >> 4]++;
    cnt[ss[VRAM + off + k] & 0xF]++;
  }
  // Die verwendeten Farben > 5 = maximal 1 (die Transparenz)
  let hi = 0, hiIdx = -1;
  for (let c = 6; c < 16; c++) if (cnt[c] > 0) { hi++; hiIdx = c; }
  if (hi > 1) continue;
  if (cnt[0] < 2) continue;
  const fill = 64 - (hiIdx >= 0 ? cnt[hiIdx] : 0);
  if (fill >= 3 && fill <= 48) tiles.push({ off, T: hiIdx });
}
console.log('Die Text-Glyph-Kandidaten: ' + tiles.length);

// Die Runs >= 3
const runs = [];
let st = -1, prev = -64, T = -1;
for (const t of tiles) {
  if (t.off - prev === 32 && t.T === T) prev = t.off;
  else {
    if (st >= 0 && prev + 32 - st >= 3 * 32) runs.push({ st, en: prev + 32, T });
    st = t.off; prev = t.off; T = t.T;
  }
}
if (st >= 0 && prev + 32 - st >= 3 * 32) runs.push({ st, en: prev + 32, T });
console.log('Die Runs (>= 3 Tiles): ' + runs.length);
for (const r of runs) console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' = ' + ((r.en - r.st) / 32) + ' Tiles, T=' + r.T);
// Die Einzellagen der ersten 40 Kandidaten
console.log('\nDie ersten 40 Kandidaten-Lagen: ' + tiles.slice(0, 40).map(t => '0x' + t.off.toString(16) + '(T' + t.T + ')').join(' '));
