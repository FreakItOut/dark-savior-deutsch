// r191b.js — FR mit FR-Baeumen dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec, raw } = require('./codec.js');
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const FRP4 = FR.readFile('D_SAVIOR/PROGRAM.004');
fs.writeFileSync('_work/fr_PROGRAM004.bin', FRP4);
const out = [];
for (const f of ['507', '508', '509', '517']) {
  const B = FR.readFile('D_SAVIOR/PROGRAM.' + f);
  fs.writeFileSync('_work/fr_bank' + f + '.bin', B);
  const k = makeCodec(FRP4, B);
  const list = k.entries(B);
  console.log('===== FR PROGRAM.' + f + ' (' + list.length + ') =====');
  let shown = 0;
  for (const e of list) {
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    if (!r.out.length) continue;
    const t = raw(r.out);
    out.push('[' + f + '] ' + String(e.idx).padStart(4, '0') + ' (' + e.len + 'B) ' + t);
    if (t.length > 35 && shown < 5) { console.log(t.slice(0, 160)); shown++; }
  }
}
fs.writeFileSync('_work/dialog_fr.txt', out.join('\r\n'), 'utf8');
console.log('-> _work/dialog_fr.txt');
