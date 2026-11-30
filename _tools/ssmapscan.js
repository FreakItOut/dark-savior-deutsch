// ssmapscan.js — Die Pattern-Name-Map finden: die 8-kB-Fenster mit den dichten kleinen u16
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;

console.log('=== Die Map-Kandidaten (die 0x2000-Fenster: >= 3000 u16 < 0x800, nicht 0) ===');
for (let off = 0; off + 0x2000 <= 0x80000; off += 0x2000) {
  let small = 0, zero = 0, distinct = new Set();
  for (let k = 0; k < 0x2000; k += 2) {
    const v = ss[VRAM + off + k] | (ss[VRAM + off + k + 1] << 8);
    if (v < 0x800) { small++; if (v !== 0) { distinct.add(v & 0x3FF); } }
    if (v === 0) zero++;
  }
  if (small > 3000) {
    console.log('  @VRAM+0x' + off.toString(16) + ': small=' + small + '/4096, zero=' + zero + ', die distinct char#s=' + distinct.size);
    // Die ersten Zeilen als die ASCII-Art
    for (let r = 0; r < 32; r++) {
      let line = '';
      for (let c = 0; c < 64; c++) {
        const v = ss[VRAM + off + (r * 64 + c) * 2] | (ss[VRAM + off + (r * 64 + c) * 2 + 1] << 8);
        const ch = v & 0x3FF;
        if (ch === 0) { line += ' '; continue; }
        if (ch >= 0x20 && ch < 0x7F) line += String.fromCharCode(ch);
        else line += (ch < 0x20 ? '~' : '?');
      }
      if (line.trim()) console.log('    r' + String(r).padStart(2) + '| ' + line.slice(0, 64));
    }
  }
}
