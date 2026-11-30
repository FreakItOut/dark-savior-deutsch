// ssmap5.js — Die Text-Tilemap @0x51000 dekodieren: die ASCII-Art!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6;

function render(base, rows, cols, label, mask) {
  console.log('\n=== ' + label + ' (VRAM+0x' + base.toString(16) + ', ' + rows + 'x' + cols + ', mask=0x' + mask.toString(16) + ') ===');
  for (let r = 0; r < rows; r++) {
    let line = '', nums = 0;
    for (let c = 0; c < cols; c++) {
      const o = VRAM + base + (r * cols + c) * 2;
      const v = ss[o] | (ss[o + 1] << 8);
      const ch = v & mask;
      if (ch === 0) { line += ' '; continue; }
      if (ch >= 0x20 && ch < 0x7F) { line += String.fromCharCode(ch); nums++; }
      else line += (ch < 0x20 ? '~' : '?');
    }
    console.log(String(r).padStart(3) + '| ' + line + (nums ? '  <<' : ''));
  }
}
render(0x51000, 32, 64, 'Die Tilemap 64x32', 0xFFF);
render(0x51000, 64, 32, 'Die Tilemap 32x64', 0xFFF);
