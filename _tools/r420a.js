// r420a.js — Von Code referenzierte Offsets inspizieren (0x2C9F0, 0x303D0, 0x30000)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
function dump(from, to, tag) {
  console.log('\n' + tag);
  for (let p = from; p < to; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
dump(0x2c9e0, 0x2ca60, 'um 0x2C9F0');
dump(0x303c0, 0x30410, 'um 0x303D0');
dump(0x30000, 0x30040, 'um 0x30000');
// Wieviele u16-Werte < 0x100 im Block? (Tilemap-Indizies)
let small = 0, total = 0;
for (let p = 0x2ae90; p + 1 < 0x308a0; p += 2) { total++; if (d.readUInt16BE(p) < 0x100) small++; }
console.log('\nu16 < 0x100 im Block: ' + small + '/' + total + ' (' + (100 * small / total).toFixed(1) + '%)');
