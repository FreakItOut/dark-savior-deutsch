// r412a.js — Ende von PROGRAM.496 und Blockanfang inspizieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
function dump(from, to, tag) {
  console.log('\n' + tag + '  0x' + from.toString(16) + '..0x' + to.toString(16));
  for (let p = from; p < to; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
dump(0x2ae70, 0x2af00, 'Blockanfang');
dump(0x2fff0, 0x30080, 'Grenze 0x30000');
dump(0x307f0, 0x308a9, 'Dateiende');
// Was steht bei 0x30890?
console.log('\nu32 @0x30890 = 0x' + d.readUInt32BE(0x30890).toString(16));
// Wie viele Nullen am Ende?
let z = 0;
for (let p = d.length - 1; p >= 0 && d[p] === 0; p--) z++;
console.log('Nullen am Dateiende: ' + z);
