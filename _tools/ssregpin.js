// ssregpin.js — Das Register-Layout fixieren: die MPABN0-Signatur finden
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V2D = 0x1c7bd6;
const BLOCK = 0x81124;

// Die Signatur: die 4 u16-LE-Worte 3E3E,3E3E,3F3F,3F3F = die bytes 3e 3e 3e 3e 3f 3f 3f 3f
const sig = Buffer.from([0x3e, 0x3e, 0x3e, 0x3e, 0x3f, 0x3f, 0x3f, 0x3f]);
let idx = -1;
while ((idx = ss.indexOf(sig, idx + 1)) >= 0 && idx < V2D + BLOCK) {
  console.log('Die MPABN0-Signatur @VDP2+0x' + (idx - V2D).toString(16));
}

// Auch die State-0
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
idx = -1;
while ((idx = ss0.indexOf(sig, idx + 1)) >= 0 && idx < V2D + BLOCK) {
  console.log('[State-0] Die MPABN0-Signatur @VDP2+0x' + (idx - V2D).toString(16));
}

// Um die Signatur herum: die 0x40 Bytes dumpen (die Register identifizieren)
idx = ss.indexOf(sig);
if (idx >= 0) {
  const start = idx - 0x60;
  console.log('\nDie Umgebung (VDP2+0x' + (start - V2D).toString(16) + ' .. +0x' + (idx + 0x30 - V2D).toString(16) + '):');
  for (let o = start; o < idx + 0x30; o += 16) {
    let h = '';
    for (let k = o; k < o + 16; k += 2) h += (ss[k] | (ss[k + 1] << 8)).toString(16).padStart(4, '0') + ' ';
    console.log('  +' + (o - V2D).toString(16).padStart(4) + ': ' + h);
  }
}
