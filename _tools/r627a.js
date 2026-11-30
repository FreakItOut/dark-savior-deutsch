// r627a.js - Bereich 0x20883..0x25FD4 ansehen (nicht von der 82er-Tabelle abgedeckt, FR-geaendert)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
function hex(d, a, n, tag) {
  console.log('\n--- ' + tag + ' ab 0x' + a.toString(16) + ' ---');
  for (let p = a; p < a + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
hex(eu, 0x20860, 0x1c0, 'EU');
hex(fr, 0x20860, 0x1c0, 'FR');
hex(eu, 0x22680, 0xc0, 'EU');
hex(fr, 0x22680, 0xc0, 'FR');
