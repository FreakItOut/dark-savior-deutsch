// r245a.js — Was wurde zuletzt dekodiert? (State 0x2D00D4, Datenzeiger 0x2BBC93)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const R = require('./ram_ss5.js');

const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const L = k.entries(B);
const target = 0x2BBC93 - 0x2B9000;
console.log('Zieloffset im Bankfile: 0x' + target.toString(16));
let idx = -1;
for (let i = 0; i < L.length; i++) if (L[i].off <= target && target < L[i].off + L[i].len) { idx = i; break; }
console.log('Eintrag: ' + (idx >= 0 ? '507/' + idx + '  off=0x' + L[idx].off.toString(16) + ' len=' + L[idx].len : 'keiner'));
if (idx >= 0) {
  console.log('Text: ' + toText(k.decode(0x2B9000 + L[idx].off, L[idx].len * 8).out));
}
console.log('\nBankbytes bei 0x2C80..0x2CC0 (Datei):');
for (let p = 0x2C80; p < 0x2CC0; p += 16) {
  const row = B.slice(p, p + 16);
  console.log('0x' + p.toString(16) + '  ' + [...row].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...row].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
}
// Dekodiere ab 0x2BBC93 mit State (ctx 0x83, Maske 1)
console.log('\nRAM-Bytes ab 0x2BBC80:');
console.log(R.dump(0x2BBC80, 0x40));
