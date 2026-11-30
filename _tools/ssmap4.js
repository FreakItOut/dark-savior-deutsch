// ssmap4.js — Die Tilemap-Region lokalisieren: die 0x1000+k-Namen-Dichte
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6;

// Pro 4-kB-Block: die Anzahl der Namen mit char# = 0x20-0x7F
console.log('=== Die char#-Dichte pro 4 kB (die VRAM) ===');
const WIN = 0x1000;
for (let off = 0; off + 2 <= 0x80000; off += WIN) {
  let textChars = 0, names = 0;
  for (let k = off; k + 2 <= off + WIN; k += 2) {
    const v = ss[VRAM + k] | (ss[VRAM + k + 1] << 8);
    if (v === 0) continue;
    names++;
    const c = v & 0xFFF;
    if (c >= 0x20 && c < 0x80) textChars++;
  }
  if (textChars > 40) {
    console.log('  VRAM+0x' + off.toString(16) + ': ' + textChars + ' Text-chars / ' + names + ' Namen');
  }
}

// Die VDP2-Register dumpen (die 0x124 B am Block-Ende)
console.log('\n=== Die VDP2-Register (@0x248bd6): ===');
const REGS = 0x248bd6;
for (let o = 0; o < 0x124; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k += 2) {
    const v = ss[REGS + k] | (ss[REGS + k + 1] << 8);
    h += v.toString(16).padStart(4, '0') + ' ';
  }
  console.log('  r[' + (o / 2).toString().padStart(3) + ']: ' + h);
}
