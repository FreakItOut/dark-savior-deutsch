// r202b.js — QA: Satzzeichen-Zaehlung deutsch vs englisch
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const { fromText } = require('./text.js');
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
const cnt = (arr, v) => arr.filter(x => x === v).length;
let bad = 0;
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  const list = k.entries(B);
  for (let i = 0; i < list.length; i++) {
    const key = f + ':' + i;
    if (!tr.has(key)) continue;
    let de;
    try { de = fromText(tr.get(key)); } catch (e) { continue; }
    const en = k.decode(0x2B9000 + list[i].off, list[i].len * 8).out;
    const deE = cnt(de, 0x2b), enE = cnt(en, 0x2b);
    const deQ = cnt(de, 0x3f), enQ = cnt(en, 0x3f);
    if (Math.abs(deE - enE) > 0 || Math.abs(deQ - enQ) > 0) {
      bad++;
      if (bad <= 25) console.log(key + '  ! ' + enE + '->' + deE + '   ? ' + enQ + '->' + deQ + '   ' + tr.get(key).slice(0, 50));
    }
  }
}
console.log('Abweichungen: ' + bad + ' von ' + tr.size);
