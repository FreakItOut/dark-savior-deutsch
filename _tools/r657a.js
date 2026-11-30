// r657a.js — Huffman-Scan (Dialog-Baeume) in 506/0BOOT/495/512 nach Buchtext
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const WORDS = ['blue', 'myster', 'lavian', 'bloom', 'garian', 'attack', 'defense'];
const files = ['D_SAVIOR/PROGRAM.506', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.516'];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  const k = makeCodec(P4, d, { bankBase: 0 });
  let hits = 0;
  for (let off = 0; off < d.length - 4; off += 2) {
    let r;
    try { r = k.decode(off, 400); } catch (e) { continue; }
    if (!r.out || r.out.length < 8) continue;
    const t = toText(r.out).toLowerCase();
    if (WORDS.some((w) => t.includes(w))) {
      console.log(name + ' @0x' + off.toString(16) + ': ' + JSON.stringify(toText(r.out).slice(0, 70)));
      if (++hits > 5) break;
    }
  }
  console.log(name + ': ' + hits + ' Treffer');
}
