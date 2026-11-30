// r332a.js — Stichproben aus dem gebauten Track dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const file = process.argv[2] || '_work/de_track1.bin';
const F = makeFsm(fs.readFileSync(file));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const checks = [
  ['507', 36], ['507', 37], ['507', 38], ['507', 59], ['507', 191],
  ['508', 175], ['507', 70], ['507', 81],
];
for (const [num, idx] of checks) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + num);
  const k = makeCodec(P4, B);
  const list = k.entries(B);
  const e = list[idx];
  const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
  console.log(num + '/' + String(idx).padStart(4, '0') + ' (' + e.len + ' B): ' + JSON.stringify(t));
}
