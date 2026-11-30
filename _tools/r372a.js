// r372a.js — Suche im Bank 507: welche Bitstrom-Position ergibt als erste Zeile "Du!"?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const list = k.entries(B);
const hits = [];
for (let i = 0; i < list.length; i++) {
  const e = list[i];
  for (let s = e.off - 2; s <= e.off + 6; s++) {
    if (s < 0) continue;
    let r;
    try { r = k.decode(0x2B9000 + s, (e.len + 6) * 8); } catch (err) { continue; }
    if (!r.out.length) continue;
    const t = toText(r.out);
    const first = t.split('\\n')[0];
    if (/^(?:\{[0-9a-f]{2}\})*Du!\s*$/.test(first) || first.replace(/\{[0-9a-f]{2}\}/g, '') === 'Du!') {
      hits.push({ i, s, t: t.slice(0, 100) });
    }
  }
}
console.log('Treffer: ' + hits.length);
for (const h of hits.slice(0, 20)) console.log('  Eintrag ' + h.i + ' Start 0x' + h.s.toString(16) + ': ' + JSON.stringify(h.t));
