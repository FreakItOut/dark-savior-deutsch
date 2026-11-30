// r352a.js — Eintraege um den Datenzeiger 0x3260 (Bank 507) ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const list = k.entries(B);
console.log('Eintraege: ' + list.length);
// Eintrag, der 0x3260 enthaelt, und Nachbarn
for (let i = 0; i < list.length; i++) {
  const e = list[i];
  if (e.off <= 0x3260 && 0x3260 < e.off + 1 + e.len) {
    console.log('0x3260 liegt in Eintrag ' + i + ' (off=0x' + e.off.toString(16) + ' len=' + e.len + ')');
    for (let j = Math.max(0, i - 3); j <= Math.min(list.length - 1, i + 3); j++) {
      const x = list[j];
      const t = toText(k.decode(0x2B9000 + x.off, x.len * 8).out);
      console.log('  #' + j + ' off=0x' + x.off.toString(16) + ' len=' + x.len + ' : ' + JSON.stringify(t));
    }
    break;
  }
}
