// r734a.js — PROGRAM.506: Literale in den PROGRAM.004-Bereich (0x2B9000..) und Tabellenbezug
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM506.bin');
const BASE = 0x06030000;
const hits = new Map();
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x2b0000 && v < 0x300000) {
    const k = '0x' + v.toString(16);
    if (!hits.has(k)) hits.set(k, []);
    hits.get(k).push(BASE + p);
  }
}
console.log('Literale 0x2B0000..0x2FFFFF:', hits.size);
for (const [v, at] of [...hits].sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) {
  console.log(v + '  <- ' + at.map(a => '0x' + a.toString(16)).join(', '));
}
