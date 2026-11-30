// ssmapextract.js — Die VDP2-Text-Tilemap komplett extrahieren: die ASCII-Art!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6; // die VDP2-VRAM-Basis im Save-State

// Die Tilemap @0x70000-0x78000: die 64-u16-Zeilen, die Pattern-Namen
// char# = name & 0xFFF; 0 = das Leerzeichen
function renderMap(base, rows, cols, label) {
  console.log('\n=== ' + label + ' (VRAM+0x' + base.toString(16) + ', ' + rows + '×' + cols + ') ===');
  for (let r = 0; r < rows; r++) {
    let line = '', nums = 0;
    for (let c = 0; c < cols; c++) {
      const o = VRAM + base + (r * cols + c) * 2;
      const name = ss[o] | (ss[o + 1] << 8);
      const ch = name & 0xFFF;
      if (ch === 0) { line += ' '; continue; }
      if (ch >= 0x20 && ch < 0x7F) { line += String.fromCharCode(ch); nums++; }
      else if (ch < 0x20) { line += '.'; }
      else { line += '?'; nums++; }
    }
    const marker = nums > 0 ? ' <<' : '';
    console.log(String(r).padStart(3) + '| ' + line + marker);
  }
}
// Der Bereich um 0x72000: die Zeilen @0x70000-0x74000, 64 breit
renderMap(0x70000, 64, 64, 'Die Tilemap @0x70000-0x78000 (64 breit)');
