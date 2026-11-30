// ssnbg1.js — NBG1-Map @VRAM+0x7E000 (korrekte Basis) = die Text-Schicht?
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;

for (const base of [0x7E000, 0x7C000]) {
  console.log('=== Map @VRAM+0x' + base.toString(16) + ' (die Nicht-Null-Zeilen, die Bytes als [Seite][Glyph]) ===');
  let found = 0;
  for (let r = 0; r < 64; r++) {
    let cells = [], any = false;
    for (let c = 0; c < 64; c++) {
      const o = VRAM + base + (r * 64 + c) * 2;
      const v = ss[o] | (ss[o + 1] << 8);
      cells.push(v); if (v) any = true;
    }
    if (!any) continue;
    found++;
    // Die Bytes: [hi][lo] = [Seite][Glyph] (BE-Interpretation)
    console.log('r' + String(r).padStart(2) + ': ' + cells.slice(0, 48).map(v => v === 0 ? '....' : v.toString(16).padStart(4, '0')).join(' '));
  }
  if (!found) console.log('  (leer)');
}
