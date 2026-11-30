// r350a.js — Decoder-Struktur im Fehler-RAM finden (Zeiger auf Baumtabelle)
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const BASE = 0x200000;
const TABLE = 0x3c75dc;   // RAM-Adresse der Baumtabelle (aus r345a)
const hits = [];
const pat = Buffer.alloc(4);
pat.writeUInt32BE(TABLE);
let i = -1;
while ((i = ram.indexOf(pat, i + 1)) >= 0) hits.push(i);
console.log('Zeiger auf Baumtabelle: ' + hits.length + ' Treffer');
function dump(p, n) {
  for (let q = p; q < p + n; q += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = ram[q + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + (BASE + q).toString(16) + '  ' + h + ' ' + s);
  }
}
for (const h of hits.slice(0, 10)) {
  console.log('\n-- Treffer bei RAM 0x' + (BASE + h).toString(16));
  dump(h - 16, 96);
}
