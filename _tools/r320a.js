// r320a.js — alle Woerter mit ae/oe/ue/ss in de.txt sammeln
const fs = require('fs');
const txt = fs.readFileSync('_work/de.txt', 'utf8');
const counts = new Map();
for (const line of txt.split(/\r?\n/)) {
  const m = line.match(/^[\d,\/]+=(.*)$/);
  if (!m) continue;
  const v = m[1].replace(/\{[0-9a-f]{2}\}/gi, ' ').replace(/\\n/g, ' ');
  for (const w of v.split(/[^A-Za-zÄÖÜäöüß]+/)) {
    if (!w) continue;
    if (/ae|oe|ue|ss|Ae|Oe|Ue|SS|AE|OE|UE/.test(w)) counts.set(w, (counts.get(w) || 0) + 1);
  }
}
const list = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
console.log('Woerter mit Kandidaten: ' + list.length);
for (const [w, n] of list) console.log(String(n).padStart(4) + '  ' + w);
