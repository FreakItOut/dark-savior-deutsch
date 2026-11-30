// ssfont.js — Die Font-Glyphen im VDP2-VRAM finden: die 2-Farb-8x8-Runs
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6 + 0x124;

// Die 32-B-Fenster: die Nibbles = 2 Farben (0 + X) -> die Glyph!
// Der Run >= 20 = der Font-Block
console.log('=== Die 2-Farb-Tile-Runs (die Font-Kandidaten) ===');
const tiles = []; // [offset, colors, the count of the set nibbles]
for (let off = 0; off + 32 <= 0x80000; off += 32) {
  const cnt = new Array(16).fill(0);
  for (let k = 0; k < 32; k++) {
    cnt[ss[VRAM + off + k] >> 4]++;
    cnt[ss[VRAM + off + k] & 0xF]++;
  }
  const used = cnt.filter(c => c > 0).length;
  if (used === 2 && cnt[0] > 0) {
    const set = cnt.findIndex((c, i) => i > 0 && c > 0);
    const total = 64;
    const fill = total - cnt[0];
    if (fill >= 4 && fill <= 40) tiles.push({ off, set, fill });
  }
}
console.log('Die Glyph-Kandidaten: ' + tiles.length);

// Die Runs finden (die kontinuierlichen Offsets)
const runs = [];
let st = -1, prev = -64;
for (const t of tiles) {
  if (t.off - prev === 32) { prev = t.off; }
  else { if (st >= 0 && prev - st >= 20 * 32) runs.push({ st, en: prev + 32 }); st = t.off; prev = t.off; }
}
if (st >= 0 && prev - st >= 20 * 32) runs.push({ st, en: prev + 32 });
console.log('Die Runs (>= 20 Tiles): ' + runs.length);
for (const r of runs) {
  console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + ((r.en - r.st) / 32) + ' Tiles)');
}

// Die Glyphs des größten Runs als ASCII-Art ausgeben (die 40 ersten)
if (runs.length) {
  const r = runs.sort((a, b) => (b.en - b.st) - (a.en - a.st))[0];
  console.log('\n=== Die Glyphen des Runs @0x' + r.st.toString(16) + ' (die ersten 48) ===');
  for (let t = 0; t < 48 && r.st + t * 32 + 32 <= r.en; t++) {
    const to = r.st + t * 32;
    console.log('Tile #' + (t) + ' (VRAM+0x' + to.toString(16) + '):');
    for (let y = 0; y < 8; y++) {
      let row = '';
      for (let x = 0; x < 8; x++) {
        const b = ss[VRAM + to + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        row += nib === 0 ? '.' : '#';
      }
      console.log('    ' + row);
    }
  }
}
