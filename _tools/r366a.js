// r366a.js — Stage-Dateien: [L][Bitstrom]-Eintraege mit EU-Baeumen finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const name = process.argv[2] || 'D_SAVIOR/PROGRAM.011';
const d = EU.readFile(name);
const k = makeCodec(euP4, d);
const hits = [];
for (let off = 0; off + 4 < d.length; off++) {
  const L = d[off];
  if (L < 8 || L > 200) continue;
  let r;
  try { r = k.decode(0x2B9000 + off + 1, L * 8); } catch (e) { continue; }
  const used = Math.ceil(r.used / 8);
  if (used !== L) continue;              // Bitstrom muss genau L Bytes fuellen
  if (r.err) continue;
  const t = toText(r.out);
  if (!t.endsWith('{83}')) continue;
  const s = t.slice(0, -4);
  if (s.length < 8) continue;
  if (/[^A-Za-z0-9 .,'!?\-:;\n{}\[\]]/.test(s)) continue;
  if (!/[A-Za-z]{3}/.test(s)) continue;
  hits.push({ off, L, s });
}
console.log(name + ': ' + hits.length + ' Eintraege');
for (const h of hits.slice(0, 12)) console.log('  0x' + h.off.toString(16) + ' L=' + h.L + ': ' + JSON.stringify(h.s.slice(0, 90)));
