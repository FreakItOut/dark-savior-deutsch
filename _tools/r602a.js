// r602a.js - Die 13 Buch-Datensaetze: Rohbytes + FR-Vergleich
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
const ptrs = [0x1b9ba, 0x1bae6, 0x1bc50, 0x1bdba, 0x1beea, 0x1bff6, 0x1c106, 0x1ccc8, 0x1cefc, 0x1d476, 0x1d5f8, 0x1d7d0, 0x1d9be];
function hex(d, a, n) {
  let out = '';
  for (let i = 0; i < n; i += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16 && a + i + k < d.length; k++) {
      const v = d[a + i + k];
      h += v.toString(16).padStart(2, '0') + ' ';
      s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.';
    }
    out += '  ' + (a + i).toString(16).padStart(6, '0') + '  ' + h.padEnd(48) + ' ' + s + '\n';
  }
  return out;
}
ptrs.forEach((off, i) => {
  const len = eu.readUInt16BE(off);
  console.log('\n### Datensatz [' + i + '] Datei 0x' + off.toString(16) + '  len=0x' + len.toString(16) + ' (' + len + ')');
  process.stdout.write(hex(eu, off, 96));
  let diff = 0;
  for (let k = 0; k < len + 2; k++) if (eu[off + k] !== fr[off + k]) diff++;
  console.log('  EU/FR Diff in diesem Satz: ' + diff + '/' + (len + 2));
});
console.log('\n### Nach Datensatz [12] (0x1E06E..0x1E500)');
process.stdout.write(hex(eu, 0x1e062, 0x260));
