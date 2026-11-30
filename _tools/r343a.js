// r343a.js — Regionen um die Baumdaten in PROGRAM.004 ansehen (EU)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.004');
const b = DE.readFile('D_SAVIOR/PROGRAM.004');

function dump(buf, from, to, tag) {
  console.log('\n== ' + tag + ' 0x' + from.toString(16) + '..0x' + to.toString(16));
  for (let p = from; p < to; p += 16) {
    let hex = '', asc = '';
    for (let k = 0; k < 16; k++) {
      const v = buf[p + k];
      hex += v.toString(16).padStart(2, '0') + ' ';
      asc += v >= 32 && v < 127 ? String.fromCharCode(v) : '.';
    }
    console.log('  0x' + p.toString(16) + '  ' + hex + ' ' + asc);
  }
}
dump(a, 0x25f80, 0x26200, 'EU');
dump(b, 0x25f80, 0x26200, 'DE');
// Wie viele Bytes sind im "Gap" original ueberhaupt Nicht-Null?
let nz = 0, firstNz = -1, lastNz = -1;
for (let p = 0x25fc9; p < 0x27000; p++) if (a[p] !== 0) { nz++; if (firstNz < 0) firstNz = p; lastNz = p; }
console.log('\nGap 0x25FC9..0x27000 (EU): ' + nz + ' Nicht-Null-Bytes' + (nz ? ', 0x' + firstNz.toString(16) + '..0x' + lastNz.toString(16) : ''));
