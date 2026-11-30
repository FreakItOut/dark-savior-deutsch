// r634a.js - Literale/Zeiger in den Bereich 0x2E0000..0x2F0000 (Buch-Textzone hinter der Tabelle?)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
const hits = [];
for (let p = 0; p + 4 <= eu.length; p += 2) {
  const v = eu.readUInt32BE(p);
  if (v >= 0x2e0000 && v < 0x2f0001) hits.push([p, v]);
}
console.log('u32-Verweise auf 0x2E0000..0x2F0000: ' + hits.length);
for (const [p, v] of hits) console.log('  Datei 0x' + p.toString(16) + ' (RAM 0x' + (p + BASE).toString(16) + ') -> 0x' + v.toString(16));
// auch 16-bit
const h16 = [];
for (let p = 0; p + 2 <= eu.length; p += 2) {
  const v = eu.readUInt16BE(p);
  if (v >= 0x2e00 && v < 0x2f00) h16.push([p, v]);
}
console.log('\nu16-Verweise auf 0x2E00..0x2F00: ' + h16.length + (h16.length ? '  erste: ' + h16.slice(0, 20).map(([p, v]) => '0x' + p.toString(16) + '->0x' + v.toString(16)).join(', ') : ''));
