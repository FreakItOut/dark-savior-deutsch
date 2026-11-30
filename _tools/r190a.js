// r190a.js — Analyse der Symbole >= 0x80 + Ziffern-/Sonderzeichen-Kontexte
const fs = require('fs');
const { loadDisc, makeCodec, raw } = require('./codec.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const all = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) all.push({ file: f, idx: e.idx, syms: k.decode(0x2B9000 + e.off, e.len * 8).out });
}
const cnt = new Map();
for (const e of all) for (const c of e.syms) cnt.set(c, (cnt.get(c) || 0) + 1);
const hi = [...cnt].filter(([c]) => c >= 0x80).sort((a, b) => b[1] - a[1]);
console.log('Symbole >= 0x80: ' + hi.length + ' verschiedene, ' + hi.reduce((a, x) => a + x[1], 0) + ' Vorkommen');
console.log(hi.map(([c, n]) => '0x' + c.toString(16) + ':' + n).join('  '));
console.log('');
// pro Datei
for (const f of FILES) {
  const n = all.filter(e => e.file === f).reduce((a, e) => a + e.syms.filter(c => c >= 0x80).length, 0);
  console.log(f + ': ' + n + ' Symbole >= 0x80');
}
console.log('');
// Kontexte
for (const [c] of hi.slice(0, 12)) {
  console.log('--- 0x' + c.toString(16) + ' (' + cnt.get(c) + ') ---');
  let shown = 0;
  for (const e of all) {
    for (let i = 0; i < e.syms.length; i++) {
      if (e.syms[i] === c) {
        const s = e.syms.slice(Math.max(0, i - 26), i).map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '{' + x.toString(16).padStart(2, '0') + '}').join('')
          + ' <<0x' + c.toString(16) + '>> ' + e.syms.slice(i + 1, i + 18).map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '{' + x.toString(16).padStart(2, '0') + '}').join('');
        console.log('   [' + e.file + '#' + e.idx + '] ' + s);
        shown++;
        if (shown >= 4) break;
      }
    }
    if (shown >= 4) break;
  }
}
