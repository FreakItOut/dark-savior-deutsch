// sslinebuf.js — Der Dialog-Text-Buffer: die Zeilen-Offsets dereferenzieren!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const WRAML = 0x248d1a + 0x110000; // die File-Basis der WRAM-L (Saturn 0x00200000)

// Die Zeilen-Tabelle @0x002b8d90: die Records (x, y, 0x27, offset) als u16-LE
const TBL = WRAML + 0xB8D90;
console.log('=== Die Zeilen-Tabelle @0x002b8d90 (die u16-LE): ===');
const records = [];
for (let k = 0; k < 40; k++) {
  const x = ss[TBL + k * 8] | (ss[TBL + k * 8 + 1] << 8);
  const y = ss[TBL + k * 8 + 2] | (ss[TBL + k * 8 + 3] << 8);
  const w = ss[TBL + k * 8 + 4] | (ss[TBL + k * 8 + 5] << 8);
  const off = ss[TBL + k * 8 + 6] | (ss[TBL + k * 8 + 7] << 8);
  if (x === 0 && y === 0 && off === 0) break;
  records.push({ k, x, y, w, off });
  console.log('  #' + k + ': x=' + x + ' y=' + y + ' w=0x' + w.toString(16) + ' off=0x' + off.toString(16));
}

// Die Dereferenzierung: der Text @0x002b8d90 - 0x6ea?? oder @+off?
// Zwei Hypothesen: die Buffer-Basis = 0x002b8d90, die Offsets = relativ dazu
function show(off, n, label) {
  console.log('\n=== ' + label + ' (0x' + (0x200000 + off).toString(16) + '): ===');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const b = ss[WRAML + k];
      h += b.toString(16).padStart(2, '0') + ' ';
      a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +' + o.toString(16).padStart(5) + ': ' + h + ' ' + a);
  }
}
// Die Hypothese A: die Offsets = relativ zur Tabellen-Basis
show(0x6ea, 0x180, 'Die Hypothese A: 0x002b8d90 + 0x6ea');
// Die Hypothese B: die Offsets = absolut in WRAM-L
show(0x06ea, 0x100, 'Die Hypothese B: WRAM-L + 0x6ea');

// Die u16-Deutung der Zeile @0x6ea (falls die Codes = 16-Bit!):
console.log('\n=== Die u16-LE-Deutung der Zeile @Tabellen-Basis+0x6ea: ===');
for (let k = 0; k < 39; k++) {
  const v = ss[TBL + 0x6ea + k * 2] | (ss[TBL + 0x6ea + k * 2 + 1] << 8);
  process.stdout.write(v.toString(16).padStart(4, '0') + ' ');
}
console.log('');
