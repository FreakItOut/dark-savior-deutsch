// sszones.js — Die dekomprimierten 507-Zonen: die Pointer-Ziele dumpen!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const WRAML = 0x248d1a + 0x110000; // die Saturn 0x00200000

// Die Pointer aus dem 507-Header (EU = FR identisch!)
const ptrs = [0x2BAFC4, 0x2B93D2, 0x2B903C, 0x2B9A82, 0x2B9A20, 0x2B9AB2, 0x2C6FAC, 0x2C56D8, 0x2C6F98];
const sizes = { 0x10: 'sz1', 0xE8: 'sz2', 0x1428: 'sz3', 0xFE: 'sz4' };

function dumpSaturn(addr, n, label) {
  const off = WRAML + (addr - 0x200000);
  console.log('\n=== ' + label + ' (0x' + addr.toString(16) + ') ===');
  for (let o = 0; o < n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const b = ss[off + k];
      h += b.toString(16).padStart(2, '0') + ' ';
      a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +' + o.toString(16).padStart(4) + ': ' + h + ' ' + a);
  }
}

// Die Dialog-Text-Zone (die Pointer 2-5 = 0x2B903C-0x2B9AB2)
dumpSaturn(0x2B8D50, 0x140, 'Die Zeilen-Tabelle + die Umgebung (die R-Pointer-Zone)');
dumpSaturn(0x2B903C, 0x100, 'Die Zone @ptr 0x2B903C');
dumpSaturn(0x2B93D2, 0x100, 'Die Zone @ptr 0x2B93D2');
dumpSaturn(0x2B9A20, 0x100, 'Die Zone @ptr 0x2B9A20-0x2B9AB2');
dumpSaturn(0x2BAFC4, 0x100, 'Die Zone @ptr 0x2BAFC4');
