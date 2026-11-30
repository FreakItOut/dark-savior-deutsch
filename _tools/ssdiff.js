// ssdiff.js — DAS STATE-DIFF: die VDP2-VRAM-Unterschiede State-0 vs State-1
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa; // die VRAM-Basis (beide States = gleiches Layout)

// Das Diff in 128-B-Fenstern
console.log('=== Die VRAM-Diff-Regionen (>= 8 veraenderte Bytes pro 128-B-Fenster) ===');
let regions = [];
let cur = null;
for (let off = 0; off + 128 <= 0x80000; off += 128) {
  let diff = 0;
  for (let k = 0; k < 128; k++) if (ss0[VRAM + off + k] !== ss1[VRAM + off + k]) diff++;
  const changed = diff >= 8;
  if (changed && !cur) cur = { st: off, en: off + 128 };
  else if (changed && cur) cur.en = off + 128;
  else if (!changed && cur) { if (cur.en - cur.st >= 128) regions.push(cur); cur = null; }
}
if (cur) regions.push(cur);
for (const r of regions) {
  console.log('  @VRAM+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + ((r.en - r.st) / 1024).toFixed(1) + ' kB)');
}
