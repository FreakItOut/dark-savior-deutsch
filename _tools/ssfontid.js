// ssfontid.js — Die Font-Tile-Identifikation: welche Char#-Formel = richtig?
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;

function renderTile(charNo, label) {
  let art = [];
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      row += nib === 0 ? '.' : (nib < 8 ? 'x' : '#');
    }
    art.push(row);
  }
  console.log(label + ' (char#' + charNo + ' @VRAM+0x' + (charNo * 32).toString(16) + '): ' + art.join(' | '));
}

// Die Box-Kandidaten: die 0x87 (der >>8) vs 0x287 (der +0x200) vs die 0x10 (der >>11)
renderTile(0x287, 'Kandidat A');
renderTile(0x28F, 'Kandidat B (+8)');
renderTile(0x87, 'Kandidat C');
renderTile(0x10, 'Kandidat D');
renderTile(0x0, 'Kandidat E (die 0)');
// Und die Nachbarn: 0x290-0x2A0 (die vermutete Glyph-Region!)
for (const c of [0x280, 0x281, 0x282, 0x283, 0x284, 0x285, 0x286, 0x288, 0x289, 0x290, 0x2A0, 0x2B0]) {
  renderTile(c, 'Region');
}
