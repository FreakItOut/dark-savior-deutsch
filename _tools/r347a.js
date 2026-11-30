// r347a.js — RAM um den "Du!"-Treffer und Textpuffer-Suche
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const BASE = 0x200000;
function dump(a, n) {
  const o = a - BASE;
  for (let p = o; p < o + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = ram[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + (BASE + p).toString(16) + '  ' + h + ' ' + s);
  }
}
dump(0x3c0a20, 160);
// Grobe Heuristik: laengere ASCII-Textbloecke in der Naehe
console.log('\nASCII-Bloecke (>=20 druckbare Zeichen) ab 0x3C0000:');
for (let p = 0x3c0000 - BASE; p < 0x3d0000 - BASE; p++) {
  let n = 0;
  while (p + n < ram.length && ram[p + n] >= 0x20 && ram[p + n] < 0x7f) n++;
  if (n >= 20) { console.log('  0x' + (BASE + p).toString(16) + ' (' + n + '): ' + JSON.stringify(ram.slice(p, p + Math.min(n, 90)).toString('latin1'))); p += n; }
}
