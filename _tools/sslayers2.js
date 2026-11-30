// sslayers2.js — Der Ebenen-Render der Region 0x260000 (die 49-kB-Diff-Region!)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Region 0x260000-0x26C400; die Zeilen = 0x80 B? Test: die 0x100-B-Zeilen (512 px)
// Der Wert k = '#'
for (let v = 0; v < 16; v++) {
  let count = 0;
  const rows = [];
  for (let row = 0; row < 24; row++) {
    const o = 0x60000 + row * 0x400; // 0x400 B = 1024 px/Zeile?
    let line = '';
    for (let k = 0; k < 0x400; k++) {
      const b = ss[WRAML + o + k];
      for (const nib of [(b >> 4), (b & 0xF)]) {
        if (nib === v) { line += '#'; count++; } else line += ' ';
      }
    }
    rows.push(line);
  }
  if (count > 400) {
    console.log('\n=== Der Wert ' + v + ' (' + count + ' Pixel) — die ersten 12 Zeilen (die 512-px-Haelften) ===');
    for (let r = 0; r < 12; r++) {
      console.log(rows[r].slice(0, 512));
    }
  }
}
