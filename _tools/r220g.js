// r220g.js — alle Eintraege von 509 und 517 ausgeben (Schnellsuche nach Item-Texten)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
for (const f of ['509', '517']) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = makeCodec(P4, B);
  const L = k.entries(B);
  console.log('===== ' + f + ' (' + L.length + ')');
  const seen = new Set();
  for (let i = 0; i < L.length; i++) {
    const t = toText(k.decode(0x2B9000 + L[i].off, L[i].len * 8).out);
    if (seen.has(t)) continue;
    seen.add(t);
    console.log(String(i).padStart(4) + ': ' + JSON.stringify(t));
  }
}
