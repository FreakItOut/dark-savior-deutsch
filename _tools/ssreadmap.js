// ssreadmap.js — DER DIALOGTEXT: die Map @0x1E896 in der Namen-Reihenfolge!
const fs = require('fs');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = 0x1c7cfa;
const MAPPOS = 0x1E896;

// Die Map-Namen ab 0x1E896: die u16 = [glyph 8b][page+flags 8b]
// Die Tile = @VRAM + ((name & 0xFFF) + 0x3000) * 32
// Das Render: die 4 Textzeilen x 39 chars x 16 px
for (let line = 0; line < 4; line++) {
  console.log('\n=== Die Textzeile ' + (line + 1) + ' ===');
  // Die Zeile = die 2 Tile-Reihen (die 16 px = 2x8)
  const mapBase = MAPPOS + line * 0x80; // die Zeilen-Stride testet 0x80
  for (let half = 0; half < 2; half++) {
    for (let y = 0; y < 8; y++) {
      let line2 = '';
      for (let c = 0; c < 39; c++) {
        const mo = VRAM + mapBase + half * 0x40 + c * 2; // die Top-Row: die 39 Namen?? (die 0x40 = die Haelfte von 0x80)
        const name = ssB[mo] | (ssB[mo + 1] << 8);
        const charNo = (name & 0xFFF) + 0x3000;
        for (let ix = 0; ix < 8; ix++) {
          const b = ssB[VRAM + charNo * 32 + y * 4 + (ix >> 1)];
          const nib = (ix & 1) ? (b & 0xF) : (b >> 4);
          line2 += nib === 0 ? ' ' : (nib <= 2 ? '#' : (nib <= 5 ? '+' : (nib === 0xf ? '.' : '?')));
        }
      }
      console.log(line2);
    }
  }
}
