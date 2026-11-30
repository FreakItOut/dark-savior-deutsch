// ssfont2.js — Der Font-Scan mit der KORREKTEN VRAM-Basis (beide States!)
const fs = require('fs');
const VRAM1 = 0x1c7bd6;  // der State 0 (die VRAM = der Block-Start!)
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss2 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');

function scanGlyphs(ss, vbase, label) {
  console.log('\n=== ' + label + ': die 2-Farb-Tile-Runs (die VRAM @0x' + vbase.toString(16) + ') ===');
  const tiles = [];
  for (let off = 0; off + 32 <= 0x80000; off += 32) {
    const cnt = new Array(16).fill(0);
    for (let k = 0; k < 32; k++) {
      cnt[ss[vbase + off + k] >> 4]++;
      cnt[ss[vbase + off + k] & 0xF]++;
    }
    const used = cnt.filter(c => c > 0).length;
    if (used === 2 && cnt[0] > 0) {
      const fill = 64 - cnt[0];
      if (fill >= 4 && fill <= 44) tiles.push(off);
    }
  }
  console.log('Die Glyph-Kandidaten: ' + tiles.length);
  // Die Runs (>= 12 Tiles hintereinander)
  const runs = [];
  let st = -1, prev = -64;
  for (const t of tiles) {
    if (t - prev === 32) prev = t;
    else { if (st >= 0 && prev + 32 - st >= 12 * 32) runs.push({ st, en: prev + 32 }); st = t; prev = t; }
  }
  if (st >= 0 && prev + 32 - st >= 12 * 32) runs.push({ st, en: prev + 32 });
  console.log('Die Runs (>= 12 Tiles): ' + runs.length);
  for (const r of runs) {
    console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + ((r.en - r.st) / 32) + ' Tiles)');
  }
  return runs;
}
const runs1 = scanGlyphs(ss1, VRAM1, 'State 0');
const runs2 = scanGlyphs(ss2, VRAM1, 'State 1');

// Der größte Run: die Glyphen zeigen (die ersten 40)
function showRun(ss, vbase, r, label) {
  console.log('\n=== ' + label + ': die Glyphen @0x' + r.st.toString(16) + ' ===');
  for (let t = 0; t < 40 && r.st + (t + 1) * 32 <= r.en; t++) {
    const to = vbase + r.st + t * 32;
    let art = [];
    for (let y = 0; y < 8; y++) {
      let row = '';
      for (let x = 0; x < 8; x++) {
        const b = ss[to + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        row += nib === 0 ? '.' : '#';
      }
      art.push(row);
    }
    console.log('#' + t + ': ' + art.join(' / '));
  }
}
if (runs1.length) showRun(ss1, VRAM1, runs1.sort((a, b) => (b.en - b.st) - (a.en - a.st))[0], 'State 0');
if (runs2.length) showRun(ss2, VRAM1, runs2.sort((a, b) => (b.en - b.st) - (a.en - a.st))[0], 'State 1');
