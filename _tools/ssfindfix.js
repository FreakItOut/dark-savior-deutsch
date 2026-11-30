// ssfindfix.js — Die korrigierte Suche: das Byte 9E + das High-Byte ?2
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;

// Der Name = [9E][H] wobei H & 0x0F = 0x02 (der char# 0x29E, D12-13 = 0, D14 = der Teil von H!)
// 0x329E = 0011 0010 1001 1110: D11-0 = 0x29E; die Palette = D14-12 = 001?? hmm:
// 0x329E >> 12 = 3 = D15-12: D15 = 0, D14-12 = 011?? hmm: 3 = 0011: D15 = 0, D14 = 1, D13 = 1, D12 = 0!
// Also: der char# = 0x29E, die Palette-Bits = D14-12 = 011 = 3?? hmm — die Suche: [9E][H], H ∈ 0x02..0xF2 mit H&0xF = 2
for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
  let total = 0;
  const spots = [];
  for (let i = 0; i + 2 <= 0x80000; i += 2) {
    if (ss[VRAM + i] === 0x9E && (ss[VRAM + i + 1] & 0x0F) === 0x02) {
      total++;
      if (spots.length < 8) spots.push({ i, h: ss[VRAM + i + 1] });
    }
  }
  console.log('[' + label + '] Die 0x29E-Namen: ' + total + ' Treffer');
  for (const s of spots) console.log('  @VRAM+0x' + s.i.toString(16) + ' (der Name 0x' + (s.h << 8 | 0x9E).toString(16) + ')');
}
