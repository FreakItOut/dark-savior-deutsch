// sstextbuf.js — DER DIALOG-TEXT-PUFFER @0x260000+Offsets!!!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Zeilen-Offsets aus der Tabelle: 0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA
const offs = [0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA];
for (const off of offs) {
  const addr = 0x260000 + off;
  const fo = WRAML + off;
  console.log('\n=== Die Line @0x' + addr.toString(16) + ' ===');
  for (let o = 0; o < 64; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const b = ss[fo + k];
      h += b.toString(16).padStart(2, '0') + ' ';
      a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +' + o.toString(16).padStart(3) + ': ' + h + ' ' + a);
  }
}
