// ssfinaltext.js — DER TEXT: die Map-Zeilen 10-18 → die Glyph-Tiles → die ASCII-Art!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const MAP = 0x7C000;

// Die Map-Zeilen 10-18: die Namen
console.log('=== Die Map-Zeilen 10-18 (die Namen, die ersten 40 Zellen) ===');
const grid = [];
for (let r = 0; r < 64; r++) {
  grid.push([]);
  for (let c = 0; c < 64; c++) {
    const v = ss[VRAM + MAP + (r * 64 + c) * 2] | (ss[VRAM + MAP + (r * 64 + c) * 2 + 1] << 8);
    grid[r].push(v);
  }
}
for (let r = 10; r < 19; r++) {
  console.log('r' + r + ': ' + grid[r].slice(0, 40).map(v => v.toString(16).padStart(4, '0')).join(' '));
}

// Die Tile-Render: die char# = name & 0xFFF (die 4bpp 8x8 = 32 B)
function renderTile(charNo) {
  const art = [];
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[VRAM + charNo * 32 + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      row += nib === 0 ? '.' : '#';
    }
    art.push(row);
  }
  return art;
}

// Die Zeile 12 = die 20 ersten Zellen als die Glyph-Art (die 8-px-hoch!)
console.log('\n=== Die Zeile 12 = die Glyphen (die 20 Zellen) ===');
const art = [];
for (let c = 0; c < 20; c++) {
  const v = grid[12][c];
  const ch = v & 0xFFF;
  art.push(renderTile(ch));
}
// Die horizontale Ausgabe: die 8 Zeilen
for (let y = 0; y < 8; y++) {
  console.log('  ' + art.map(a => a[y]).join(' '));
}
console.log('Die char#s: ' + grid[12].slice(0, 20).map(v => (v & 0xFFF).toString(16)).join(' '));

// Die Zeile 13
console.log('\n=== Die Zeile 13 = die Glyphen (die 20 Zellen) ===');
const art2 = [];
for (let c = 0; c < 20; c++) {
  art2.push(renderTile(grid[13][c] & 0xFFF));
}
for (let y = 0; y < 8; y++) {
  console.log('  ' + art2.map(a => a[y]).join(' '));
}
console.log('Die char#s: ' + grid[13].slice(0, 20).map(v => (v & 0xFFF).toString(16)).join(' '));
