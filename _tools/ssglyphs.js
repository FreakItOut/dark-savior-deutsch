// ssglyphs.js — Die Glyph-Tiles aus der Line @0x872 rendern: die Buchstaben!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VDP2_DATA = 0x1c7bd6;
const VRAM = VDP2_DATA + 0x124;
const WRAML = 0x248d1a + 0x110000;

// Die Line @0x2B0000+0x872 = die u16-Namen
const LINE = WRAML + 0x872;
const names = [];
for (let k = 0; k < 32; k++) {
  names.push(ss[LINE + k * 2] | (ss[LINE + k * 2 + 1] << 8));
}
console.log('Die Line-Namen: ' + names.map(v => v.toString(16).padStart(4, '0')).join(' '));

// Die Tiles rendern (die 4bpp 8x8 = 32 B): char# = name & 0xFFF (und &0x7FF testen)
function renderTile(charNo, label) {
  console.log('\n' + label + ' (Tile #' + charNo + ' @VRAM+0x' + (charNo * 32).toString(16) + '):');
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const o = VRAM + charNo * 32 + y * 4 + (x >> 1);
      const b = ss[o];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      row += nib === 0 ? '.' : (nib < 8 ? 'x' : '#');
    }
    console.log('  ' + row);
  }
}
// Die häufigsten Namen der Line: 0xDA75 (leer?), 0xD675, 0xE53
for (const [mask, name] of [[0xFFF, 0xD675], [0x7FF, 0xD675], [0xFFF, 0xDA75], [0xFFF, 0xCE53]]) {
  renderTile(name & mask, 'mask=0x' + mask.toString(16) + ' name=0x' + name.toString(16));
}
