// r200a.js — Arbeitsliste: einmalige Texte nach Laenge (kurze zuerst)
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const map = new Map();
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
    if (!map.has(t)) map.set(t, []);
    map.get(t).push(f + '/' + String(e.idx).padStart(4, '0'));
  }
}
const max = parseInt(process.argv[2] || '40', 10);
const list = [...map.entries()].filter(([t]) => t.length <= max).sort((a, b) => a[0].length - b[0].length);
console.log('Einmalige Texte <= ' + max + ' Zeichen: ' + list.length + '  (Eintraege: ' + list.reduce((a, x) => a + x[1].length, 0) + ')');
for (const [t, refs] of list) {
  console.log('| ' + refs.join(',') + ' | ' + t.replace(/\n/g, ' / '));
}
