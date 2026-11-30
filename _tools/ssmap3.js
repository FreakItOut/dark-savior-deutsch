// ssmap3.js — Die Tilemap mit der &0xFFF-Maske: der Dialog-Text!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6;

// Die Pattern-Namen: char# = name & 0xFFF; die Palette = die Bits 12-14
// Der Text = die char# 0x20-0x7F; das Space = 0
console.log('=== Der Textzeilen-Scan (die char# = name&0xFFF) ===');
const rows = [];
for (let off = 0; off + 64 <= 0x80000; off += 2) {
  let vals = [], ok = true, nz = 0;
  for (let k = 0; k < 32; k++) {
    const v = ss[VRAM + off + k * 2] | (ss[VRAM + off + k * 2 + 1] << 8);
    const c = v & 0xFFF;
    if (c >= 0x80) { ok = false; break; }
    if (c !== 0) nz++;
    vals.push(c);
  }
  if (ok && nz >= 10) rows.push({ off, vals, nz });
}
console.log('Die Zeilen-Kandidaten: ' + rows.length);

// Die Zeilen-Pitch: die Funde gruppieren
let prev = -999, count = 0;
for (const r of rows) {
  if (r.off - prev < 0x3C) continue;
  prev = r.off;
  const pal = (ss[VRAM + r.off] | (ss[VRAM + r.off + 1] << 8)) >> 12;
  const txt = r.vals.map(v => v === 0 ? ' ' : (v >= 0x20 && v < 0x7F) ? String.fromCharCode(v) : '<' + v.toString(16) + '>').join('');
  console.log('  @0x' + r.off.toString(16).padStart(6) + ' pal' + pal + ' (' + r.nz + '): ' + txt);
  if (++count >= 70) { console.log('  ...'); break; }
}
