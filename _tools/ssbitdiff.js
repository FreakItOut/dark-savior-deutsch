// ssbitdiff.js — Der Diff-Layer der Text-Bitmap: die geaenderten Nibbles = der Text!
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const B = 0x1c7bd6 + 0x653C0;
const W = 352, ROWS = 48, BPR = 176;

// Der Diff-Layer: die veraenderten Nibbles = '#' (State-A = '+', State-B = '-')
console.log('=== Der Diff-Layer der 352x48-Bitmap (die geaenderten = der Text) ===');
for (let y = 0; y < ROWS; y++) {
  let line = '';
  for (let x = 0; x < W; x++) {
    const bA = ssA[B + y * BPR + (x >> 1)];
    const bB = ssB[B + y * BPR + (x >> 1)];
    const nA = (x & 1) ? (bA & 0xF) : (bA >> 4);
    const nB = (x & 1) ? (bB & 0xF) : (bB >> 4);
    if (nA !== nB) {
      // Die Aenderung: der State-B-Wert = der neue Text! 0 = der weisse Text!
      line += nB === 0 ? '#' : (nB <= 2 ? '@' : (nB <= 5 ? '+' : (nB === 0xf ? '.' : 'x')));
    } else {
      line += nA === 0 ? ' ' : (nA === 0xf ? ' ' : ' ');
    }
  }
  console.log(line);
}
