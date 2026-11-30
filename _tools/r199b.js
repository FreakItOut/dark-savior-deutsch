// r199b.js — Duplikatanalyse: wie viele verschiedene Texte gibt es?
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const map = new Map();
let total = 0;
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    const syms = k.decode(0x2B9000 + e.off, e.len * 8).out;
    const t = toText(syms);
    total++;
    if (!map.has(t)) map.set(t, []);
    map.get(t).push(f + ':' + e.idx);
  }
}
console.log('Eintraege gesamt: ' + total);
console.log('Verschiedene Texte: ' + map.size);
const dup = [...map.values()].filter(v => v.length > 1);
console.log('Mehrfach vorkommend: ' + dup.length + ' Texte, ' + dup.reduce((a, v) => a + v.length, 0) + ' Eintraege');
const byCount = {};
for (const v of dup) byCount[v.length] = (byCount[v.length] || 0) + 1;
console.log('Verteilung: ' + Object.entries(byCount).sort((a, b) => b[0] - a[0]).map(([k, v]) => k + 'x:' + v).join(' '));
// Laengenverteilung
const lens = [...map.keys()].map(t => t.length).sort((a, b) => a - b);
console.log('Textlaenge: min=' + lens[0] + ' median=' + lens[Math.floor(lens.length / 2)] + ' max=' + lens[lens.length - 1] + '  Zeichen gesamt=' + lens.reduce((a, b) => a + b, 0));
// Unikate pro Datei
for (const f of FILES) {
  const uniq = [...map.entries()].filter(([t, v]) => v.some(x => x.startsWith(f + ':'))).length;
  console.log('  ' + f + ': ' + uniq + ' verschiedene Texte');
}
