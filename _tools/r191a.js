// r191a.js — FR-Version mit EU-Baeumen dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec, raw } = require('./codec.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
for (const f of ['507', '508', '509', '517']) {
  const B = FR.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = makeCodec(P4, B);
  const list = k.entries(B);
  console.log('===== FR PROGRAM.' + f + '  (' + list.length + ' Eintraege) =====');
  let shown = 0;
  for (const e of list) {
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    if (!r.out.length) continue;
    if (r.err && r.err !== null) { }
    const t = raw(r.out);
    if (t.length > 40 && shown < 6) {
      console.log('#' + e.idx + ' (' + e.len + 'B) ' + t.slice(0, 150));
      shown++;
    }
  }
}
