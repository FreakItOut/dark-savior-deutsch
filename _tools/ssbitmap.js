// ssbitmap.js — DER DIALOGTEXT: die 352x48 4bpp-Bitmap @VRAM+0x6529C!
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = 0x1c7cfa;

// Die Region: der Block+0x653C0 = VRAM+0x6529C (mit dem regs-Offset 0x124)
const B = VRAM + 0x653C0; // = der VRAM-Offset 0x6529C (die Rechnung: 0x653C0-0x124)
const W = 352, ROWS = 48, BPR = W / 2; // 176 B/row

// Die CRAM: die Bank 0 (die Text-Ramp: 0 = weiss!)
const CRAM = 0x247cfa;
function pal(i) {
  const v = ssB[CRAM + i * 2] | (ssB[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}

// Das Render: 0 = '#' (weiss!), 1-5 = die Ramp, f = ' '
console.log('=== Der Dialogtext: die 352x48 4bpp-Bitmap ===');
for (let y = 0; y < ROWS; y++) {
  let line = '';
  for (let x = 0; x < W; x++) {
    const b = ssB[B + y * BPR + (x >> 1)];
    const nib = (x & 1) ? (b & 0xF) : (b >> 4);
    if (nib === 0) line += '#';
    else if (nib <= 5) line += '+';
    else if (nib === 0xf) line += ' ';
    else line += '-';
  }
  console.log(line);
}
