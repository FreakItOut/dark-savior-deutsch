// ssfineline.js — Die Line 1 @die Zeilen 0-7 mit den feinen Ramp-Werten
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;
const B = VRAM + 0x653C0;
const W = 352, BPR = 176;

// Die Symbole: 0 = ' ', 1 = '#', 2 = '@', 3 = '%', 4 = '=', 5 = '-', f = '.', sonst '?'
function ch(nib) {
  if (nib === 0) return ' ';
  if (nib === 1) return '#';
  if (nib === 2) return '@';
  if (nib === 3) return '%';
  if (nib === 4) return '=';
  if (nib === 5) return '-';
  if (nib === 0xf) return '.';
  return '?';
}
console.log('=== Die Zeilen 0-7 (die Line 1 = "*: Though...."!) ===');
for (let y = 0; y < 8; y++) {
  let line = '';
  for (let x = 0; x < W; x++) {
    const b = ssB[B + y * BPR + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    line += ch(nib);
  }
  console.log(line);
}
console.log('\n=== Die Zeilen 8-15 (die Line 2) ===');
for (let y = 8; y < 16; y++) {
  let line = '';
  for (let x = 0; x < W; x++) {
    const b = ssB[B + y * BPR + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    line += ch(nib);
  }
  console.log(line);
}
