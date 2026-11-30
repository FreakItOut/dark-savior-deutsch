// ssmap7.js — Die NBG0/NBG1-Maps @0x7C000/0x7E000: der gerenderte Dialog!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6; // die VDP2-VRAM im State (die regs zuerst, dann die VRAM @+0x124!)

// KORREKTUR: die VDP2-Sektion = die regs (0x124) ZUERST, dann die VRAM!
const VRAM_DATA = 0x1c7bd6 + 0x124;
const CRAM = VRAM_DATA + 0x80000;

console.log('Die VRAM-Datenbasis: 0x' + VRAM_DATA.toString(16) + ', die CRAM: 0x' + CRAM.toString(16));

function render(base, label, mask) {
  console.log('\n=== ' + label + ' (die VRAM+0x' + base.toString(16) + ') ===');
  for (let r = 0; r < 64; r++) {
    let line = '', nz = 0;
    for (let c = 0; c < 64; c++) {
      const o = VRAM_DATA + base + (r * 64 + c) * 2;
      const v = ss[o] | (ss[o + 1] << 8);
      const ch = v & mask;
      if (ch === 0) { line += ' '; continue; }
      if (ch >= 0x20 && ch < 0x7F) { line += String.fromCharCode(ch); nz++; }
      else line += (ch < 0x20 ? '~' : '?');
    }
    if (line.trim().length) console.log(String(r).padStart(2) + '| ' + line);
  }
}
// Die NBG0-Map @0x7C000 (die 64x64, 1-word names, der char# = &0xFFF)
render(0x7C000, 'Die NBG0-Map A/B', 0xFFF);
// Die NBG1-Map @0x7E000
render(0x7E000, 'Die NBG1-Map A/B', 0xFFF);
