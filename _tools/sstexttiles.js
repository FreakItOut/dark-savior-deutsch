// sstexttiles.js — Die Text-Tiles finden: weiße AA-Glyphen (Farbe 0 vorhanden, <= 7 Farben)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

// Der Bereich um die Box-Tiles herum + der ganze VRAM
const tiles = [];
for (let off = 0x40000; off + 32 <= 0x60000; off += 32) {
  const cnt = new Array(16).fill(0);
  for (let k = 0; k < 32; k++) {
    cnt[ss[VRAM + off + k] >> 4]++;
    cnt[ss[VRAM + off + k] & 0xF]++;
  }
  const used = cnt.filter(c => c > 0).length;
  if (used <= 7 && cnt[0] >= 2) {
    const fill = 64 - cnt.filter((c, i) => i !== 0).reduce((a, b) => a + b, 0);
    // fill = die Anzahl der Farbe-0-Pixel
    if (cnt[0] >= 3 && cnt[0] <= 50) tiles.push({ off, used, w: cnt[0] });
  }
}
console.log('Die Weiß-Enthaltenden-Kandidaten (0x40000-0x60000): ' + tiles.length);
for (const t of tiles.slice(0, 60)) {
  console.log('  @0x' + t.off.toString(16) + ' (char#0x' + (t.off / 32).toString(16) + ') Farben=' + t.used + ' Weiß=' + t.w);
}
