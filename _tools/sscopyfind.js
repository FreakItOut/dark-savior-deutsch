// sscopyfind.js — Die Tile-Kopie-Suche: wohin werden die Text-Tiles kopiert?
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;

// Die Quelle: die geaenderten Tiles @0x653C0+ (die ersten 20 mit dem Inhalt ≠ 0)
const source = [];
for (let t = 0x653C0; t + 32 <= 0x67600; t += 32) {
  let nz = 0;
  for (let k = 0; k < 32; k++) if (ssB[VRAM + t + k] !== 0) nz++;
  if (nz >= 8) source.push(t);
}
console.log('Die Quell-Tiles (der Inhalt ≠ 0): ' + source.length);

// Die Suche: jede Quelle im GANZEN VRAM kopiert? (der gleiche 32-B-Inhalt)
const targets = {};
for (const src of source.slice(0, 30)) {
  const pat = ssB.slice(VRAM + src, VRAM + src + 32);
  for (let i = 0; i + 32 <= 0x80000; i += 32) {
    if (i >= 0x653C0 && i < 0x67600) continue;
    let same = true;
    for (let k = 0; k < 32; k++) {
      if (ssB[VRAM + i + k] !== pat[k]) { same = false; break; }
    }
    if (same) {
      const key = '0x' + (i - src).toString(16);
      targets[key] = (targets[key] || 0) + 1;
    }
  }
}
console.log('\nDie Kopie-Offsets (das Ziel - die Quelle):');
for (const [k, c] of Object.entries(targets).sort((a, b) => b[1] - a[1])) {
  console.log('  ' + k + ': ' + c + ' Tiles');
}
if (!Object.keys(targets).length) console.log('  Keine Kopien — die Tiles = einmalig im VRAM');
