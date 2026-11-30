// sswramdiff.js — Das WRAM-L-Diff: der Dialog-Puffer zwischen den States
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000; // die Saturn 0x00200000

console.log('=== Das WRAM-L-Diff (die 256-B-Fenster, >= 16 veraenderte Bytes) ===');
let cur = null;
const regions = [];
for (let off = 0; off + 256 <= 0x100000; off += 256) {
  let diff = 0;
  for (let k = 0; k < 256; k++) if (ss0[WRAML + off + k] !== ss1[WRAML + off + k]) diff++;
  const changed = diff >= 16;
  if (changed && !cur) cur = { st: off, en: off + 256 };
  else if (changed && cur) cur.en = off + 256;
  else if (!changed && cur) { if (cur.en - cur.st >= 256) regions.push(cur); cur = null; }
}
if (cur) regions.push(cur);
for (const r of regions) {
  console.log('  WRAM-L +0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + ((r.en - r.st) / 1024).toFixed(1) + ' kB) = Saturn 0x' + (0x200000 + r.st).toString(16));
}
