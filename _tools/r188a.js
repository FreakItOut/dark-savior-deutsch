// r188a.js — Vollstaendiger Decode mit korrigierter Speicherkarte + Qualitaetsmessung
const fs = require('fs');
const { loadDisc, makeCodec, render, raw } = require('./codec.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];

const all = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  const list = k.entries(B);
  for (const e of list) {
    const r = k.decode(0x2B9000 + e.off, e.len * 8);
    all.push({ file: f, idx: e.idx, len: e.len, syms: r.out, err: r.err, used: r.used });
  }
}
console.log('Eintraege gesamt: ' + all.length);

// Metrik 1: endet der Eintrag mit 0x83 oder 0x00 direkt vor dem Budget?
let end83 = 0, endOther = 0;
for (const e of all) {
  const tail = e.syms.slice(-3);
  if (tail.includes(0x83)) end83++; else endOther++;
}
console.log('Eintraege mit 0x83 am Ende: ' + end83 + '  ohne: ' + endOther);

// Metrik 2: Zeichenklassen
let chars = 0, letters = 0, ctrl = 0, hi = 0;
for (const e of all) for (const c of e.syms) {
  chars++;
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) letters++;
  else if (c < 0x20) ctrl++;
  else if (c >= 0x80) hi++;
}
console.log('Symbole gesamt: ' + chars + '  Buchstaben ' + (100 * letters / chars).toFixed(2) + '%  Steuerzeichen ' + (100 * ctrl / chars).toFixed(2) + '%  >=0x80 ' + hi);

// Metrik 3: "verdaechtige" Eintraege = viele seltene Symbole
function suspicious(e) {
  const s = render(e.syms);
  const bad = (s.match(/[^A-Za-z0-9 \n.,'?!:;\-{}\[\]|]/g) || []).length;
  return bad > s.length * 0.06;
}
const susp = all.filter(suspicious);
console.log('Verdaechtige Eintraege: ' + susp.length + ' (' + (100 * susp.length / all.length).toFixed(2) + '%)');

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
console.log('Export: _work/dialog_de_source.txt');

// Stichproben: die vorher kaputten Eintraege
console.log('');
for (const [f, i] of [['507', 35], ['507', 37], ['507', 38], ['507', 40], ['517', 126], ['517', 9]]) {
  const e = all.find(x => x.file === f && x.idx === i);
  console.log('[' + f + '] #' + i + ' (' + e.len + 'B): ' + raw(e.syms).slice(0, 130));
}
