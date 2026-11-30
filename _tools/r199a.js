// r199a.js — Verifikation: gepatchten Track zuruecklesen und deutsche Texte pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const TR = makeFsm(fs.readFileSync('_work/de_track1.bin'));
const P4 = TR.readFile('D_SAVIOR/PROGRAM.004');
const FILES = ['507', '508', '509', '517'];
let total = 0, ok = 0, fail = 0;
for (const f of FILES) {
  const B = TR.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = makeCodec(P4, B);
  let good = 0, bad = 0, err = 0;
  for (const e of k.entries(B)) {
    total++;
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    if (r.err) { err++; continue; }
    const txt = toText(r.out);
    if (txt.includes('{83}')) good++; else bad++;
  }
  console.log(f + ': Terminator ok=' + good + ' fehlt=' + bad + ' Decoderfehler=' + err);
  ok += good; fail += bad + err;
  // Probe
  if (f === '507') {
    const list = k.entries(B);
    for (const i of [0, 3, 9, 27, 34, 46, 53, 59, 60, 100]) {
      const e = list[i];
      const r = k.decode(0x2B9000 + e.off, e.len * 8);
      console.log('   #' + String(i).padStart(4) + ' (' + e.len + 'B): ' + toText(r.out).replace(/\n/g, ' / ').slice(0, 120));
    }
  }
}
console.log('');
console.log('Gesamt: ' + ok + ' ok, ' + fail + ' fehlerhaft von ' + total);
