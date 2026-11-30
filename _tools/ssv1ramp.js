// ssv1ramp.js — Der Ramp-Glyph-Scan im VDP1-VRAM (4bpp + 8bpp)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V1 = 0x107b96;

// 4bpp: die Ramp = die Farben 0-5, die Transparenz = 1 weiterer Wert
const t4 = [];
for (let off = 0; off + 32 <= 0x80000; off += 32) {
  const cnt = new Array(16).fill(0);
  for (let k = 0; k < 32; k++) {
    cnt[ss[V1 + off + k] >> 4]++;
    cnt[ss[V1 + off + k] & 0xF]++;
  }
  let hi = 0;
  for (let c = 6; c < 16; c++) if (cnt[c] > 0) hi++;
  if (hi > 1) continue;
  if (cnt[0] < 3 || cnt[0] > 50) continue;
  t4.push(off);
}
console.log('Die 4bpp-Ramp-Kandidaten im V1: ' + t4.length);
const runs = [];
let st = -1, prev = -64;
for (const t of t4) {
  if (t - prev === 32) prev = t;
  else { if (st >= 0 && prev + 32 - st >= 3 * 32) runs.push({ st, en: prev + 32 }); st = t; prev = t; }
}
if (st >= 0 && prev + 32 - st >= 3 * 32) runs.push({ st, en: prev + 32 });
for (const r of runs) console.log('  4bpp-Run @V1+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' = ' + ((r.en - r.st) / 32) + ' Tiles');

// 8bpp: 64-B-Tiles, die Werte 0-5 + max 2 andere
const t8 = [];
for (let off = 0; off + 64 <= 0x80000; off += 64) {
  const cnt = new Array(256).fill(0);
  for (let k = 0; k < 64; k++) cnt[ss[V1 + off + k]]++;
  const used = cnt.filter(c => c > 0).length;
  if (used < 2 || used > 9) continue;
  let hi = 0;
  for (let c = 6; c < 256; c++) if (cnt[c] > 0) hi++;
  if (hi > 2) continue;
  if (cnt[0] < 3 || cnt[0] > 50) continue;
  t8.push(off);
}
console.log('\nDie 8bpp-Ramp-Kandidaten im V1: ' + t8.length);
const runs8 = [];
st = -1; prev = -128;
for (const t of t8) {
  if (t - prev === 64) prev = t;
  else { if (st >= 0 && prev + 64 - st >= 3 * 64) runs8.push({ st, en: prev + 64 }); st = t; prev = t; }
}
if (st >= 0 && prev + 64 - st >= 3 * 64) runs8.push({ st, en: prev + 64 });
for (const r of runs8) console.log('  8bpp-Run @V1+0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' = ' + ((r.en - r.st) / 64) + ' Tiles');
if (t8.length && t8.length < 100) console.log('Die 8bpp-Lagen: ' + t8.map(t => '0x' + t.toString(16)).join(' '));
