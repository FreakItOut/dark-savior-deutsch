// r202a.js — Quelltext mit korrigierter Codepage neu exportieren
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const out = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  out.push('; ================= PROGRAM.' + f + ' =================');
  for (const e of k.entries(B)) {
    const syms = k.decode(0x2B9000 + e.off, e.len * 8).out;
    out.push('[' + f + '] ' + String(e.idx).padStart(4, '0') + ' (' + e.len + 'B)');
    out.push(toText(syms).replace(/\\{83\\}$/, ''));
  }
}
fs.writeFileSync('_work/dialog_de_source.txt', out.join('\r\n'), 'utf8');
console.log('Neu exportiert: ' + out.length + ' Zeilen');
// Kontrolle
const B = D.file('507');
const k = makeCodec(D.program, B);
const list = k.entries(B);
for (const i of [34, 42, 112, 117, 118, 126, 135]) {
  const e = list[i];
  const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
  console.log('#' + i + ': ' + t.replace(/\n/g, ' / ').slice(0, 110));
}
