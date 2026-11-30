// r737a.js — PROGRAM.506: Wer referenziert die Stringtabelle 0x06054D04 (und Nachbarwerte)?
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM506.bin');
const BASE = 0x06030000;
const targets = [0x06054d04, 0x06054d06, 0x06054d02];
for (const t of targets) {
  const hits = [];
  for (let p = 0; p + 4 <= d.length; p += 2) if (d.readUInt32BE(p) === t) hits.push(BASE + p);
  console.log('0x' + t.toString(16) + ' <- ' + hits.map(h => '0x' + h.toString(16)).join(', '));
}
// auch absolute Adressen in der Naehe (Tabelle +/- 0x100)
const near = new Map();
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x06054c00 && v <= 0x06055500) { const k = '0x' + v.toString(16); if (!near.has(k)) near.set(k, []); near.get(k).push(BASE + p); }
}
console.log('--- Literale 0x06054C00..0x06055500:');
for (const [v, at] of [...near].sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) console.log(v + '  <- ' + at.map(a => '0x' + a.toString(16)).join(', '));
