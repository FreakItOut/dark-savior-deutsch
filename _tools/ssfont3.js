// ssfont3.js — Der Font-Scan im 8bpp-Format (64 B/Tile) + die 2-Farb-Glyphen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6; // die VRAM @+0 (die regs = am Ende!)

function scan8bpp(ss, vbase, label) {
  console.log('\n=== ' + label + ': die 8bpp-2-Farb-Tiles (64 B) ===');
  const tiles = [];
  for (let off = 0; off + 64 <= 0x80000; off += 64) {
    const cnt = new Array(256).fill(0);
    for (let k = 0; k < 64; k++) cnt[ss[vbase + off + k]]++;
    const used = cnt.filter(c => c > 0).length;
    if (used === 2 && cnt[0] > 0) {
      const fill = 64 - cnt[0];
      if (fill >= 6 && fill <= 52) tiles.push(off);
    }
  }
  console.log('Die Kandidaten: ' + tiles.length);
  const runs = [];
  let st = -1, prev = -128;
  for (const t of tiles) {
    if (t - prev === 64) prev = t;
    else { if (st >= 0 && prev + 64 - st >= 16 * 64) runs.push({ st, en: prev + 64 }); st = t; prev = t; }
  }
  if (st >= 0 && prev + 64 - st >= 16 * 64) runs.push({ st, en: prev + 64 });
  console.log('Die Runs (>= 16 Tiles): ' + runs.length);
  for (const r of runs) console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + ((r.en - r.st) / 64) + ' Tiles)');
  return runs;
}
const runs = scan8bpp(ss, VRAM, 'State 1');
if (runs.length) {
  const r = runs.sort((a, b) => (b.en - b.st) - (a.en - a.st))[0];
  console.log('\n=== Die Glyphen @0x' + r.st.toString(16) + ' (die ersten 30) ===');
  for (let t = 0; t < 30 && r.st + (t + 1) * 64 <= r.en; t++) {
    const to = VRAM + r.st + t * 64;
    for (let y = 0; y < 8; y++) {
      let row = '';
      for (let x = 0; x < 8; x++) {
        const v = ss[to + y * 8 + x];
        row += v === 0 ? '.' : '#';
      }
      process.stdout.write(row + (y === 7 ? '\n' : ' | '));
    }
    console.log('---');
  }
}
