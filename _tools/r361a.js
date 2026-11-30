// r361a.js — Bankkopf-Interpretation: was steht bei 0x1FC4?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const addr = B.readUInt32BE(4);
console.log('Load-Adresse @+4: 0x' + addr.toString(16) + '  -> bankOff = 0x' + (addr - 0x2b9000).toString(16));
const bankOff = addr - 0x2b9000;
const tsize = B.readUInt16BE(bankOff);
console.log('tsize @0x' + bankOff.toString(16) + ' = ' + tsize + ' (0x' + tsize.toString(16) + ')  -> ' + ((tsize - 2) / 2) + ' Gruppen');
const first = bankOff + tsize;
console.log('Erster Eintrag @0x' + first.toString(16) + ': L=' + B[first]);
// u16-Tabelle bei 0x1FC4 lesen
console.log('\nu16 @0x1FC4 (je 8):');
for (let p = 0x1fc4; p < 0x1fc4 + 64; p += 16) {
  const v = [];
  for (let k = 0; k < 8; k++) v.push(B.readUInt16BE(p + k * 2));
  console.log('  0x' + p.toString(16) + ': ' + v.map((x) => x.toString(16).padStart(4, '0')).join(' '));
}
// Gruppenenden
console.log('\nGruppenenden:');
for (let g = 0; g < (tsize - 2) / 2; g++) console.log('  G' + g + ' = 0x' + B.readUInt16BE(bankOff + 2 + g * 2).toString(16));
