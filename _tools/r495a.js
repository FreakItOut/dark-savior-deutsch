// r495a.js — PROGRAM.004 nach Huffman-kodiertem Text durchsuchen (Buchtexte?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const WORDS = ['lavian', 'rose', 'flower', 'mysterious', 'bloom'];
let hits = 0;
for (let off = 0; off < 0x27000; off += 2) {
  let r;
  try { r = k.decode(0x2B9000 + off, 400); } catch (e) { continue; }
  if (!r || !r.out || r.out.length < 6) continue;
  const t = toText(r.out).toLowerCase();
  if (WORDS.some((w) => t.includes(w))) {
    console.log('@0x' + off.toString(16) + ': ' + JSON.stringify(toText(r.out).slice(0, 80)));
    if (++hits > 8) break;
  }
}
console.log('Treffer: ' + hits);
