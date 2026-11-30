// r201a.js — Diagnose: welcher Eintrag hat 0x0D -> 0x53 und fehlt im Baum?
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const { fromText } = require('./text.js');
const { buildHuffman, codes } = require('./trees.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
function parse(t) {
  const m = new Map();
  for (const line of t.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const g = line.match(/^([\d,\/]+)=(.*)$/);
    if (!g) continue;
    const v = g[2].replace(/\\n/g, '\n');
    for (const k of g[1].split(',')) {
      const mm = k.match(/^(\d{3})\/(\d{4})$/);
      if (mm) m.set(mm[1] + ':' + parseInt(mm[2], 10), v);
    }
  }
  return m;
}
const tr = parse(fs.readFileSync('_work/de.txt', 'utf8'));
console.log('Uebersetzungen: ' + tr.size);
const de = new Map();
for (const [k, v] of tr) {
  try { let s = fromText(v); if (s[s.length - 1] !== 0x83) s.push(0x83); de.set(k, s); }
  catch (e) { console.log('FEHLER ' + k + ': ' + e.message); }
}
console.log('Gueltig: ' + de.size);
const final = {};
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  final[f] = k.entries(B).map((e, i) => de.get(f + ':' + i) || k.decode(0x2B9000 + e.off, e.len * 8).out);
}
// Transition suchen
for (const f of FILES) for (let i = 0; i < final[f].length; i++) {
  const s = final[f][i];
  for (let j = 0; j < s.length - 1; j++) if (s[j] === 0x0d && s[j + 1] === 0x53) {
    console.log('0D->53 in ' + f + ':' + i + '  text=' + JSON.stringify(tr.get(f + ':' + i) || '(englisch)'));
  }
}
// Zaehlungen + Baum pruefen
const counts = new Map();
for (const f of FILES) for (const syms of final[f]) {
  let ctx = 0x83;
  for (const s of syms) { if (!counts.has(ctx)) counts.set(ctx, new Map()); counts.get(ctx).set(s, (counts.get(ctx).get(s) || 0) + 1); ctx = s; }
}
const m = counts.get(0x0d);
console.log('Kontext 0x0D: ' + [...m].map(([k, v]) => '0x' + k.toString(16) + ':' + v).join(' '));
const root = buildHuffman(m);
const cs = codes(root);
console.log('Codes: ' + [...cs.keys()].map(k => '0x' + k.toString(16)).join(' '));
