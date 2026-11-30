// r616a.js - Literale 0x2A2040..0x2A2070 (PTR_002a2050 = Pixel-Callback der Draw-Kette)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
for (let a = 0x2a2040; a < 0x2a2070; a += 4) console.log('  0x' + a.toString(16) + ' = 0x' + eu.readUInt32BE(a - BASE).toString(16));
console.log('\n--- 0x2A6C10..0x2A6C20 ---');
for (let p = 0x2a6c10; p < 0x2a6c20; p += 2) console.log('  0x' + p.toString(16) + ' = 0x' + eu.readUInt16BE(p - BASE).toString(16));
console.log('\n--- 0x2A1F5C..0x2A2060 Bytes ---');
for (let p = 0x2a1f5c; p < 0x2a2060; p += 16) {
  let h = '';
  for (let k = 0; k < 16; k++) h += eu[p + k - BASE].toString(16).padStart(2, '0') + ' ';
  console.log('  ' + p.toString(16) + '  ' + h);
}
