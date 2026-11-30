// ssmap6.js — Die NBG0-Maps rendern: die Text-Tilemap an den MPOFN-Basen!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6;

// Die Map-Basen aus MPOFN = 0x1327 (die Kandidaten): 0xE000, 0x4000, 0x6000, 0x2000
for (const base of [0xE000, 0x4000, 0x6000, 0x2000]) {
  // Nur die Zeilen mit dem Inhalt zeigen (die 64x64 = 8 KB)
  let out = [], hits = 0;
  for (let r = 0; r < 64; r++) {
    let line = '', nz = 0, text = 0;
    for (let c = 0; c < 64; c++) {
      const o = VRAM + base + (r * 64 + c) * 2;
      const v = ss[o] | (ss[o + 1] << 8);
      const ch = v & 0xFFF;
      if (ch === 0) { line += ' '; continue; }
      if (ch >= 0x20 && ch < 0x7F) { line += String.fromCharCode(ch); nz++; text++; }
      else line += (ch < 0x20 ? '.' : '#');
      nz++;
    }
    out.push(String(r).padStart(2) + '| ' + line);
    hits += text;
  }
  console.log('\n=== Die Map @0x' + base.toString(16) + ' (' + hits + ' Text-chars) ===');
  // Nur die Nicht-Leer-Zeilen + die 2 Umgebungszeilen
  let last = -10;
  for (let r = 0; r < 64; r++) {
    const t = out[r];
    const has = /\S/.test(t.slice(3));
    if (has || r - last <= 2) { console.log(t); if (has) last = r; }
  }
}
