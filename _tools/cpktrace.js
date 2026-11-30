// cpktrace.js — Die 0x20180-Region disassemblieren + die SH2-Dekompressor-Signatur-Scan
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const { disasm16 } = require('./sh2dis');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const b = eu.readFile('0BOOT.BIN');

// 1) Die 0x20180-Region disassemblieren
console.log('== Die Disassembly @0x20180 (die JSR-Ziel-Region):');
for (let o = 0x20180; o < 0x20180 + 96; o += 2) {
  const word = (b[o] << 8) | b[o + 1];
  console.log(o.toString(16).padStart(6) + ': ' + word.toString(16).padStart(4, '0') + '  ' + disasm16(word, o, 0x06000000));
}

// 2) Der Dekompressor-Signatur-Scan: die Regionen mit den SHLL2/SHLR2/SHLL8/SHLR8 + AND #1
// Die Bit-Op-Opcodes: SHLL2 = 0x4008, SHLR2 = 0x4009, SHLL8 = 0x4018, SHLR8 = 0x4019
// AND #1,R0 = 0xC901, SHLL = 0x4000, SHAR = 0x4021
console.log('\n== Die Dekompressor-Signatur-Regionen (die SHLL2/SHLR2-Dichte):');
const winSize = 256;
const scores = [];
for (let off = 0; off + winSize < b.length; off += 2) {
  let count = 0;
  for (let k = 0; k < winSize; k += 2) {
    const word = (b[off + k] << 8) | b[off + k + 1];
    if (word === 0x4008 || word === 0x4009 || word === 0x4018 || word === 0x4019) count++;
    if (word === 0xc901 || word === 0x4000 || word === 0x4021) count += 0.5;
  }
  scores.push({ off, count });
}
scores.sort((a, b2) => b2.count - a.count);
console.log('Top-10 SH2-Bit-Op-Regionen (die 256-B-Fenster):');
for (const s of scores.slice(0, 10)) console.log('  @0x' + s.off.toString(16) + ' (' + s.off + ') score=' + s.count.toFixed(1));
