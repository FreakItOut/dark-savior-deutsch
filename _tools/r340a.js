// r340a.js — Kandidaten fuer den kaputten Dialog finden ("Du!" + "komm")
const fs = require('fs');
const lines = fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/);
const hits = [];
for (const l of lines) {
  const m = l.match(/^([\d,\/]+)=(.*)$/);
  if (!m) continue;
  const t = m[2];
  if (/Du!/.test(t) && /komm/i.test(t)) hits.push(l);
  else if (/langs/i.test(t)) hits.push(l);
}
console.log('Treffer: ' + hits.length);
for (const h of hits) console.log(h);
