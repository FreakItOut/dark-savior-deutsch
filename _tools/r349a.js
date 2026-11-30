// r349a.js — Eintraege finden, die mit "... Du!" beginnen
const fs = require('fs');
const lines = fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/);
let n = 0;
for (const l of lines) {
  const m = l.match(/^([\d,\/]+)=(.*)$/);
  if (!m) continue;
  const v = m[2];
  if (/^(?:\{[0-9a-f]{2}\})*[^\\]{0,20}Du!/.test(v)) { console.log(m[1] + ' = ' + v.slice(0, 120)); n++; }
}
console.log('Treffer: ' + n);
