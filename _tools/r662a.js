// r662a.js — 507-Nachbereich: gezielt nach Lavian/bloom/rose suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const WORDS = ['lavian', 'bloom', 'rose', 'mysterious'];
const hits = [];
for (let off = 0xa69d; off < B.length - 4; off += 2) {
  let r;
  try { r = k.decode(0x2B9000 + off, 800); } catch (e) { continue; }
  if (!r.out || r.out.length < 8) continue;
  const t = toText(r.out);
  const low = t.toLowerCase();
  for (const w of WORDS) {
    if (low.includes(w)) { hits.push([off, w, t.slice(0, 100)]); break; }
  }
}
console.log('Treffer: ' + hits.length);
for (const [off, w, t] of hits.slice(0, 15)) console.log('  0x' + off.toString(16) + ' [' + w + '] ' + JSON.stringify(t));
