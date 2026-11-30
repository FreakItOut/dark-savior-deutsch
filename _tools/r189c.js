// r189c.js — Kontextbeispiele je Symbol (Codepage ableiten)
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
const h = new Map();
for (const e of all) for (const c of e.syms) h.set(c, (h.get(c) || 0) + 1);
const wanted = [...h].filter(([c, n]) => n >= 3).sort((a, b) => a[0] - b[0]);
for (const [c, n] of wanted) {
  const tag = '[' + c.toString(16).padStart(2, '0') + ']';
  const ctxs = [];
  for (const e of all) {
    const idxs = [];
    for (let i = 0; i < e.syms.length; i++) if (e.syms[i] === c) idxs.push(i);
    for (const i of idxs) {
      const s = e.syms.slice(Math.max(0, i - 22), i).map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '{' + x.toString(16).padStart(2, '0') + '}').join('')
        + ' <<' + tag + '>> ' +
        e.syms.slice(i + 1, i + 16).map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '{' + x.toString(16).padStart(2, '0') + '}').join('');
      ctxs.push(s);
      if (ctxs.length >= 4) break;
    }
    if (ctxs.length >= 4) break;
  }
  console.log('0x' + c.toString(16).padStart(2, '0') + '  n=' + String(n).padStart(5));
  for (const s of ctxs) console.log('     ' + s);
}
