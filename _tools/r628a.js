// r628a.js - Font-Deskriptor-Bereich PROGRAM.004 0x156E0..0x15840 und Breitentabelle 0x15BDC
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
function hex(a, n, tag) {
  console.log('\n--- ' + tag + ' ---');
  for (let p = a; p < a + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = eu[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
hex(0x156e0, 0x160, 'Font-Deskriptoren');
console.log('\nDeskriptor-Kandidaten als u16-Sechser:');
for (let p = 0x156e0; p < 0x15840; p += 4) {
  const a = eu.readUInt16BE(p), b = eu.readUInt16BE(p + 2), c = eu.readUInt16BE(p + 4), d = eu.readUInt16BE(p + 6);
  if (a >= 4 && a <= 64 && b >= 4 && b <= 64 && c >= 1 && c <= 8 && d >= 1 && d <= 0x100) {
    console.log('  0x' + p.toString(16) + ': w=' + a + ' h=' + b + ' bpp=' + c + ' first=0x' + d.toString(16) +
      ' data=0x' + eu.readUInt32BE(p + 8).toString(16) + ' end=0x' + eu.readUInt32BE(p + 12).toString(16));
  }
}
hex(0x15bd0, 0x60, 'Breitentabelle 0x15BDC');
