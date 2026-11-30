// r717a.js — Original-Englisch der Menue-Eintraege 507/0000..0016 (Zeilenlaengen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const list = k.entries(B);
for (let i = 0; i <= 16; i++) {
  const e = list[i];
  const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
  const clean = t.replace(/\{[0-9a-f]{2}\}/g, '').replace('{83}', '');
  const lines = clean.split('\\n').map((s) => s.length);
  console.log('#' + i + '  max=' + Math.max(...lines) + '  ' + JSON.stringify(clean));
}
