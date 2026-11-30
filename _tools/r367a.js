// r367a.js — Eintraege, deren erste Zeile (fast) nur "Du!" ist
const fs = require('fs');
const lines = fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/);
let n = 0;
for (const l of lines) {
  const m = l.match(/^([\d,\/]+)=(.*)$/);
  if (!m) continue;
  const segs = m[2].split(/\\n/);
  const clean = (s) => s.replace(/\{[0-9a-f]{2}\}/gi, '');
  const f = clean(segs[0]).trim();
  if (/^Du!?$/.test(f) || /^Du!$/.test(f)) {
    console.log(m[1] + ' : ' + JSON.stringify(m[2].slice(0, 120)));
    n++;
  }
}
console.log('Treffer: ' + n);
