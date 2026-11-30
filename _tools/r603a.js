// r603a.js - Alle Zeigertabellen im Buchbereich (0x2A9000..0x2B0000) finden
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
const ok = (v) => v >= 0x2a9000 && v < 0x2b1000;
const seqs = [];
let cur = null;
for (let p = 0; p + 4 <= eu.length; p += 2) {
  const v = eu.readUInt32BE(p);
  if (ok(v)) {
    if (cur && p === cur.end && v > cur.last) { cur.end = p + 4; cur.last = v; cur.n++; }
    else { cur = { start: p, end: p + 4, last: v, n: 1 }; seqs.push(cur); }
  }
}
const good = seqs.filter((s) => s.n >= 3);
console.log('Zeigertabellen (>=3 aufsteigende Zeiger): ' + good.length);
for (const s of good) {
  const arr = [];
  for (let k = 0; k < s.n; k++) arr.push(eu.readUInt32BE(s.start + k * 4));
  const ram = s.start + BASE;
  const lens = arr.map((v) => eu.readUInt16BE(v - BASE));
  const spans = arr.slice(1).map((v, i) => v - arr[i]);
  console.log('\nTabelle @RAM 0x' + ram.toString(16) + ' (Datei 0x' + s.start.toString(16) + ')  n=' + s.n);
  console.log('  Ziel 0x' + arr[0].toString(16) + '..0x' + arr[arr.length - 1].toString(16));
  console.log('  u16-Kopf: ' + lens.map((x) => x.toString(16)).join(' '));
  console.log('  Abstaende: ' + spans.map((x) => x.toString(16)).join(' '));
}
