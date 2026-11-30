// r608a.js - Rohdump 0x17A00..0x17C00 (Tabellenregion)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
for (let p = 0x17a00; p < 0x17c00; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = eu[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
}
console.log('\nAls u32 ab 0x17A04:');
for (let i = 0; i < 100; i++) {
  const p = 0x17a04 + i * 4;
  const v = eu.readUInt32BE(p);
  console.log('  [' + i + '] @0x' + p.toString(16) + ' = 0x' + v.toString(16));
}
