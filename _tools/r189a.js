// r189a.js — Sauberer Export + vollstaendige Symbolinventur
const fs = require('fs');
const { loadDisc, makeCodec, render, raw } = require('./codec.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const all = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    all.push({ file: f, idx: e.idx, len: e.len, syms: r.out });
  }
}
// Export
const out = [];
for (const f of FILES) {
  out.push('; ================= PROGRAM.' + f + ' =================');
  for (const e of all.filter(x => x.file === f)) {
    out.push('[' + f + '] ' + String(e.idx).padStart(4, '0') + ' (' + e.len + 'B)');
    out.push(render(e.syms));
  }
}
fs.writeFileSync('_work/dialog_de_source.txt', out.join('\r\n'), 'utf8');

// Inventur
const h = new Map();
for (const e of all) for (const c of e.syms) h.set(c, (h.get(c) || 0) + 1);
const cnt = s => all.reduce((a, e) => a + e.syms.filter(c => c === s).length, 0);
console.log('Symbole gesamt: ' + [...h.values()].reduce((a, b) => a + b, 0) + ', verschiedene: ' + h.size);
console.log('');
console.log('Byte  Anzahl   Beispielkontext');
const sorted = [...h].sort((a, b) => a[0] - b[0]);
// Kontextsammler
const ctxOf = c => {
  for (const e of all) {
    const i = e.syms.indexOf(c);
    if (i >= 0) {
      const s = e.syms.slice(Math.max(0, i - 18), i + 14);
      return raw(s);
    }
  }
  return '';
};
for (const [c, n] of sorted) {
  const ch = c >= 32 && c < 127 ? "'" + String.fromCharCode(c) + "'" : '';
  console.log('0x' + c.toString(16).padStart(2, '0') + '  ' + String(n).padStart(6) + '  ' + (ch + '        ').slice(0, 8) + ' ' + ctxOf(c).slice(0, 60));
}
