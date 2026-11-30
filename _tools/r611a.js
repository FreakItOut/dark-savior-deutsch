// r611a.js - Literalpool 0x29F110..0x29F1A0 + mov.l-PC-Relativ-Scan auf 0x29F190
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
console.log('--- Literalpool ---');
for (let a = 0x29f110; a < 0x29f1a0; a += 4) console.log('  0x' + a.toString(16) + ' = 0x' + eu.readUInt32BE(a - BASE).toString(16));
console.log('\n--- mov.l @(disp,pc) Ziele 0x29F110..0x29F1A0 ---');
const hits = [];
for (let a = 0x292000; a < 0x2a0000; a += 2) {
  const hw = eu.readUInt16BE(a - BASE);
  if ((hw & 0xF000) === 0xD000) {
    const disp = hw & 0xFFF;
    const target = ((a + 4) & ~3) + disp * 4;
    if (target >= 0x29f110 && target < 0x29f1a0) hits.push([a, target]);
  }
}
for (const [a, t] of hits) console.log('  0x' + a.toString(16) + ' -> 0x' + t.toString(16));
