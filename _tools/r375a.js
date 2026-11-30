// r375a.js — Sind die Gap-Baeume im RAM vorhanden?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = DE.readFile('D_SAVIOR/PROGRAM.004');
const base = 0x292000 - 0x0f0000;   // PROGRAM.004 in der RAM-Datei
function cmp(from, to, tag) {
  let same = 0, diff = 0, firstDiff = -1;
  for (let i = from; i < to; i++) {
    if (ram[base + i] === P4[i]) same++;
    else { diff++; if (firstDiff < 0) firstDiff = i; }
  }
  console.log(tag + ' 0x' + from.toString(16) + '..0x' + to.toString(16) + ': ' + same + ' gleich, ' + diff + ' anders' + (firstDiff >= 0 ? ' (ab 0x' + firstDiff.toString(16) + ')' : ''));
}
cmp(0x255dc, 0x256e6, 'Baumtabelle');
cmp(0x256e6, 0x25fc9, 'Baumdaten Phase 1');
cmp(0x25fc9, 0x2618e, 'Luecke');
cmp(0x2618e, 0x26246, 'Gap-Baeume');
// Baumtabelle im RAM mit Disc vergleichen
let tabDiff = 0;
for (let c = 0; c < 132; c++) if (ram.readUInt16BE(base + 0x255dc + c * 2) !== P4.readUInt16BE(0x255dc + c * 2)) tabDiff++;
console.log('Tabellenwerte unterschiedlich: ' + tabDiff + '/132');
