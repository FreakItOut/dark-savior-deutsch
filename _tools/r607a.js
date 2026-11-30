// r607a.js - Literale auf die Tabellenbasis 0x2A9A04 und Globals 0x2FB0xx finden
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
function lit(v) {
  const pat = Buffer.alloc(4); pat.writeUInt32BE(v >>> 0);
  const hits = [];
  let i = -1;
  while ((i = eu.indexOf(pat, i + 1)) >= 0) hits.push(i);
  return hits;
}
const targets = [];
for (let a = 0x2a9a00; a <= 0x2a9a10; a += 4) targets.push(a);
for (let a = 0x2fa000; a <= 0x2fb100; a += 1) targets.push(a);
for (let a = 0x2a9b00; a <= 0x2a9b50; a += 4) targets.push(a);
for (const t of targets) {
  const h = lit(t);
  if (h.length) console.log('0x' + t.toString(16) + ' -> ' + h.map((x) => 'Datei 0x' + x.toString(16) + ' (RAM 0x' + (BASE + x).toString(16) + ')').join(', '));
}
console.log('\n--- Literatur auf 0x2AD9BA (Datensatz 63) ---');
console.log(lit(0x2ad9ba).map((x) => 'Datei 0x' + x.toString(16)).join(', ') || '-');
