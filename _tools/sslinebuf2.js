// sslinebuf2.js — Die Text-Lines @0x2B0000+Offset (die Buffer-Basis-Hypothese!)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const WRAML = 0x248d1a + 0x110000; // die Saturn 0x00200000

// Die Line-Offsets aus der Tabelle @0x2B8D90: 0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA
const offs = [0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA];
for (const off of offs) {
  const addr = 0x200000 + off;
  const fo = WRAML + off;
  console.log('\n=== Die Line @0x' + addr.toString(16) + ' (der State-File-Offset 0x' + fo.toString(16) + ') ===');
  for (let o = 0; o < 80; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const b = ss[fo + k];
      h += b.toString(16).padStart(2, '0') + ' ';
      a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +' + o.toString(16).padStart(3) + ': ' + h + ' ' + a);
  }
  // Die u16-LE-Deutung
  let u = '';
  for (let k = 0; k < 32; k++) {
    const v = ss[fo + k * 2] | (ss[fo + k * 2 + 1] << 8);
    u += v.toString(16).padStart(4, '0') + ' ';
  }
  console.log('  u16-LE: ' + u);
}
