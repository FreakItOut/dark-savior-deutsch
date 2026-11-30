// r661a.js — PROGRAM.507: ungenutzten Bereich nach Huffman-Text absuchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const WORDS = ['blue', 'myster', 'lavian', 'bloom', 'garian', 'attack', 'defense', 'bracelet'];
// Gruppenenden bestimmen
const bankOff = B.readUInt32BE(4) - 0x2b9000;
const tsize = B.readUInt16BE(bankOff);
const ngroups = (tsize - 2) / 2;
let last = 0;
for (let g = 0; g < ngroups; g++) last = Math.max(last, B.readUInt16BE(bankOff + 2 + g * 2));
console.log('BankOff 0x' + bankOff.toString(16) + '  Gruppen ' + ngroups + '  letztes Ende 0x' + last.toString(16) + '  Datei 0x' + B.length.toString(16));
let hits = 0;
for (let off = last; off < B.length - 4; off += 2) {
  let r;
  try { r = k.decode(0x2B9000 + off, 500); } catch (e) { continue; }
  if (!r.out || r.out.length < 8) continue;
  const t = toText(r.out).toLowerCase();
  if (WORDS.some((w) => t.includes(w))) {
    console.log('@0x' + off.toString(16) + ': ' + JSON.stringify(toText(r.out).slice(0, 80)));
    if (++hits > 10) break;
  }
}
console.log('Treffer: ' + hits);
