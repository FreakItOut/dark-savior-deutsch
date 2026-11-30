// r312a.js — Font-Deskriptor im RAM (Save State 5) suchen
const R = require('./ram_ss5.js');
const hits = [];
for (let a = 0x200000; a < 0x2D0000; a += 2) {
  try {
    const w = R.ram16(a), h = R.ram16(a + 2), bpp = R.ram16(a + 4), fc = R.ram16(a + 6);
    if (w >= 4 && w <= 32 && h >= 4 && h <= 32 && bpp >= 1 && bpp <= 8 && fc >= 0x20 && fc <= 0x60) {
      hits.push({ a, w, h, bpp, fc, p8: R.ram32(a + 8), p12: R.ram32(a + 12) });
    }
  } catch (e) { }
}
console.log('Kandidaten: ' + hits.length);
for (const h of hits.slice(0, 25)) console.log('  0x' + h.a.toString(16) + '  w=' + h.w + ' h=' + h.h + ' bpp=' + h.bpp + ' first=0x' + h.fc.toString(16) + '  p+8=0x' + h.p8.toString(16) + ' p+12=0x' + h.p12.toString(16));
