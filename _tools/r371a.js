// r371a.js — Was passiert, wenn der Decoder mitten im Eintrag mit Kontext 0x83 startet?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
console.log('Eintrag 122 normal:');
console.log('  ' + JSON.stringify(toText(k.decode(0x2B9000 + 0x325d, 15 * 8).out)));
console.log('\nStart mitten im Eintrag (RAM-Zeiger 0x2BC260 = 0x3260):');
for (let off = 0x325d; off <= 0x3266; off++) {
  const r = k.decode(0x2B9000 + off, 15 * 8 - (off - 0x325d) * 8);
  console.log('  0x' + off.toString(16) + ': ' + JSON.stringify(toText(r.out).slice(0, 80)) + (r.err ? ' [' + r.err + ']' : ''));
}
