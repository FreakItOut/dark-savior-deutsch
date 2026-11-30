// r663a.js — Alle Banks: Nachbereich nach "bloom"/"mysterious" absuchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const WORDS = ['bloom', 'mysterious', 'bracelet', 'flower'];
for (const n of ['507', '508', '509', '517']) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + n);
  const k = makeCodec(P4, B);
  const bankOff = B.readUInt32BE(4) - 0x2b9000;
  const tsize = B.readUInt16BE(bankOff);
  const ngroups = (tsize - 2) / 2;
  let last = 0;
  for (let g = 0; g < ngroups; g++) last = Math.max(last, B.readUInt16BE(bankOff + 2 + g * 2));
  let hits = 0;
  for (let off = last; off < B.length - 4; off += 2) {
    let r;
    try { r = k.decode(0x2B9000 + off, 900); } catch (e) { continue; }
    if (!r.out || r.out.length < 8) continue;
    const t = toText(r.out);
    const low = t.toLowerCase();
    if (WORDS.some((w) => low.includes(w))) {
      console.log('PROGRAM.' + n + ' @0x' + off.toString(16) + ': ' + JSON.stringify(t.slice(0, 90)));
      if (++hits > 5) break;
    }
  }
  console.log('PROGRAM.' + n + ': ' + hits + ' Treffer (ab 0x' + last.toString(16) + ')');
}
