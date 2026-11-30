// ssclean.js — Sauberer Map-Dump: korrekte VRAM-Basis 0x1c7cfa
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7cfa;   // regs(0x124) endet hier
const CRAM = 0x247cfa;   // VRAM+0x80000

// NBG0-Map @0x7C000 (MPABN0=0x3E3E -> 0x3E*0x2000)
console.log('=== NBG0-Map @VRAM+0x7C000, alle 64 Zeilen (nur Nicht-Null) ===');
for (let r = 0; r < 64; r++) {
  let cells = [], any = false;
  for (let c = 0; c < 64; c++) {
    const o = VRAM + 0x7C000 + (r * 64 + c) * 2;
    const v = ss[o] | (ss[o + 1] << 8);
    cells.push(v); if (v) any = true;
  }
  if (!any) continue;
  console.log('r' + String(r).padStart(2) + ': ' + cells.slice(14, 58).map(v => v.toString(16).padStart(4, '0')).join(' '));
}
