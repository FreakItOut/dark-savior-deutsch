// r636a.js - Bereich 0x2DA00..0x2DC00 (EU/FR): Tabellen + Textzone
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
function hex(d, a, n, tag) {
  console.log('\n--- ' + tag + ' ---');
  for (let p = a; p < a + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
hex(eu, 0x2da00, 0x180, 'EU');
hex(fr, 0x2da00, 0x180, 'FR');
