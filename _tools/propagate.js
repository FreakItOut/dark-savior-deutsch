// propagate.js — identische englische Texte automatisch mituebersetzen
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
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

// Symbolsequenz -> Uebersetzung
const byText = new Map();
const entries = {};
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  entries[f] = [];
  for (const e of k.entries(B)) {
    const syms = k.decode(0x2B9000 + e.off, e.len * 8).out;
    const key = f + ':' + e.idx;
    entries[f].push({ idx: e.idx, syms, key });
    const sig = syms.join(',');
    if (tr.has(key)) byText.set(sig, tr.get(key));
  }
}
const out = [];
let copied = 0;
for (const f of FILES) {
  for (const e of entries[f]) {
    if (tr.has(e.key)) continue;
    const sig = e.syms.join(',');
    if (byText.has(sig)) {
      out.push(f + '/' + String(e.idx).padStart(4, '0') + '=' + byText.get(sig).replace(/\n/g, '\\n'));
      copied++;
    }
  }
}
fs.writeFileSync('_work/de_propagated.txt', out.join('\r\n'), 'utf8');
console.log('Automatisch uebertragbar: ' + copied + ' Eintraege -> _work/de_propagated.txt');
