// r330a.js — de.txt-Struktur pruefen: Bloecke mit Folgezeilen (alte mehrzeilige Form)
const fs = require('fs');
const lines = fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/);
const blocks = [];
let cur = null;
lines.forEach((l, i) => {
  const m = l.match(/^([\d,\/]+)=(.*)$/);
  if (m) { cur = { line: i + 1, keys: m[1], val: m[2], cont: [] }; blocks.push(cur); }
  else if (l.trim() && !l.trim().startsWith('#')) { if (cur) cur.cont.push(l); }
  else { cur = null; }
});
const wrapped = blocks.filter((b) => b.cont.length);
console.log('Bloecke mit Folgezeilen: ' + wrapped.length);
for (const b of wrapped) {
  console.log('  Zeile ' + b.line + '  ' + b.keys + '  +' + b.cont.length + '  [' + b.val.slice(0, 45) + ']');
}
const last = new Map();
for (const b of blocks) for (const k of b.keys.split(',')) last.set(k, b);
const trunc = [];
for (const [k, b] of last) if (b.cont.length) trunc.push(k + '@' + b.line);
console.log('Keys, deren LETZTES Vorkommen Folgezeilen hat: ' + trunc.length);
console.log(trunc.join(' '));
