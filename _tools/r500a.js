// r500a.js — Item-Datensaetze (Zeiger 0x2AD9BA -> Datei 0x1B9BA) ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
function dump(from, to, tag) {
  console.log('\n' + tag + '  (Datei 0x' + from.toString(16) + ' = RAM 0x' + (0x292000 + from).toString(16) + ')');
  for (let p = from; p < to; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + h + ' ' + s);
  }
}
dump(0x1b9ba, 0x1bf00, 'Erster Datensatz');
// Zeigertabelle komplett lesen
console.log('\nZeigertabelle @0x17B00:');
const ptrs = [];
for (let p = 0x17b00; p < 0x17b00 + 0x48; p += 4) ptrs.push(d.readUInt32BE(p));
console.log('  ' + ptrs.map((x) => '0x' + x.toString(16)).join(' '));
console.log('  Anzahl bis zum Datenbeginn (0x1B...):');
console.log('  Erste Differenz: 0x' + (ptrs[1] - ptrs[0]).toString(16) + ', zweite: 0x' + (ptrs[2] - ptrs[1]).toString(16));
