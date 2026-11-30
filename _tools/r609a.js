// r609a.js - Tabellen-Scan im gesamten Buchbereich, 0x2A9000..0x2F0002
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
const ok = (v) => v >= 0x2a9000 && v < 0x2f1000;
const seqs = [];
let cur = null;
for (let p = 0; p + 4 <= eu.length; p += 2) {
  const v = eu.readUInt32BE(p);
  if (ok(v)) {
    if (cur && p === cur.end && v > cur.last) { cur.end = p + 4; cur.last = v; cur.n++; }
    else { cur = { start: p, end: p + 4, last: v, n: 1 }; seqs.push(cur); }
  }
}
for (const s of seqs.filter((x) => x.n >= 4)) {
  const arr = [];
  for (let k = 0; k < s.n; k++) arr.push(eu.readUInt32BE(s.start + k * 4));
  console.log('\nTabelle @Datei 0x' + s.start.toString(16) + ' (RAM 0x' + (s.start + BASE).toString(16) + ') n=' + s.n);
  console.log('  Ziel 0x' + arr[0].toString(16) + '..0x' + arr[arr.length - 1].toString(16));
  const lens = [];
  for (let k = 0; k < Math.min(arr.length, 40); k++) lens.push(eu.readUInt16BE(arr[k] - BASE).toString(16));
  console.log('  u16: ' + lens.join(' '));
}
