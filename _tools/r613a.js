// r613a.js - Literale der Draw-Kette lesen (0x29F420..0x29F434, 0x29D220.., 0x29B1C0..)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
for (const a of [0x29f420, 0x29f424, 0x29f428, 0x29f42c, 0x29f430, 0x29f3f0, 0x29f3f4, 0x29f3f8, 0x29f3fc, 0x29f400, 0x29f404, 0x29f408, 0x29f40c, 0x29f410, 0x29f414, 0x29f418, 0x29f41c]) {
  console.log('  0x' + a.toString(16) + ' = 0x' + eu.readUInt32BE(a - BASE).toString(16));
}
console.log('\n--- Bytes 0x29F3A0..0x29F440 ---');
for (let p = 0x29f3a0; p < 0x29f440; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = eu[p + k - BASE]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
}
