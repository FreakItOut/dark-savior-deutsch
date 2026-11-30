// r212b.js — Diagnose-Track pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const TR = makeFsm(fs.readFileSync('_work/diag_track1.bin'));
const P4 = TR.readFile('D_SAVIOR/PROGRAM.004');
for (const f of ['507', '508', '509', '517']) {
  const B = TR.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = makeCodec(P4, B);
  const L = k.entries(B);
  let ok = 0, term = 0;
  for (const e of L) {
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    const t = toText(r.out);
    if (t.endsWith('{83}')) term++;
    if (f === '507' ? t === 'Test{83}' : true) ok++;
  }
  console.log(f + ': Terminatoren ' + term + '/' + L.length + (f === '507' ? '  507-Test-Texte ' + ok : ''));
}
const B = TR.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const L = k.entries(B);
console.log('Beispiel 507/0: L=' + L[0].len + '  ' + JSON.stringify(toText(k.decode(0x2B9000 + L[0].off, L[0].len * 8).out)));
console.log('Beispiel 507/124: L=' + L[124].len + '  ' + JSON.stringify(toText(k.decode(0x2B9000 + L[124].off, L[124].len * 8).out)));
