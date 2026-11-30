// r614a.js - Literal 0x2A3634 und Umfeld
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
for (let a = 0x2a3630; a < 0x2a3660; a += 4) console.log('  0x' + a.toString(16) + ' = 0x' + eu.readUInt32BE(a - BASE).toString(16));
console.log('\n--- Bytes 0x2A3600..0x2A3660 ---');
for (let p = 0x2a3600; p < 0x2a3660; p += 16) {
  let h = '';
  for (let k = 0; k < 16; k++) h += eu[p + k - BASE].toString(16).padStart(2, '0') + ' ';
  console.log('  ' + p.toString(16) + '  ' + h);
}
