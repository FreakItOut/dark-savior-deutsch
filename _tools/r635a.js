// r635a.js - Verweise in den Modul-Rest 0x2B0000..0x2CE000 (Datei 0x1E000..0x3C000)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
const inMod = (v) => v >= 0x2b0000 && v < 0x2ce001;
// 1) aufsteigende Tabellen
const seqs = [];
let cur = null;
for (let p = 0; p + 4 <= eu.length; p += 2) {
  const v = eu.readUInt32BE(p);
  if (inMod(v)) {
    if (cur && p === cur.end && v > cur.last) { cur.end = p + 4; cur.last = v; cur.n++; }
    else { cur = { start: p, end: p + 4, last: v, n: 1 }; seqs.push(cur); }
  }
}
const good = seqs.filter((s) => s.n >= 3);
console.log('Tabellen mit >=3 aufsteigenden Zeigern: ' + good.length);
for (const s of good) {
  const arr = [];
  for (let k = 0; k < s.n; k++) arr.push(eu.readUInt32BE(s.start + k * 4));
  console.log('\n  @Datei 0x' + s.start.toString(16) + ' (RAM 0x' + (s.start + BASE).toString(16) + ') n=' + s.n +
    '  Ziel 0x' + arr[0].toString(16) + '..0x' + arr[arr.length - 1].toString(16));
  console.log('    Abstaende: ' + arr.slice(1).map((v, i) => (v - arr[i]).toString(16)).join(' '));
}
// 2) alle Einzelverweise
const hits = [];
for (let p = 0; p + 4 <= eu.length; p += 2) {
  const v = eu.readUInt32BE(p);
  if (inMod(v)) hits.push([p, v]);
}
console.log('\nEinzelverweise gesamt: ' + hits.length);
for (const [p, v] of hits.slice(0, 60)) console.log('  0x' + p.toString(16) + ' -> 0x' + v.toString(16));
