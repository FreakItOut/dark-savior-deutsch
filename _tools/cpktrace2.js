// cpktrace2.js — Der Caller-Trace + die Bit-Leser-Signatur + der 507-Kopf
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const b = eu.readFile('0BOOT.BIN');

// 1) Die BSR-Target-Suche: wer ruft 0x7130? (die BSR = 1011 + die 12-bit signed disp)
const TARGET = 0x7130;
console.log('== Die BSR-Suche mit dem Target 0x' + TARGET.toString(16) + ':');
for (let o = 0; o + 1 < b.length; o += 2) {
  const word = (b[o] << 8) | b[o + 1];
  if ((word >> 12) === 11) { // BSR
    let disp = word & 4095;
    if (disp >= 2048) disp -= 4096;
    const t = o + 4 + disp * 2;
    if (t === TARGET) console.log('  BSR @0x' + o.toString(16) + ' → 0x' + t.toString(16));
  }
}
// 2) Die Pointer-Wert-Suche: 0x06007130 als BE32 im 0BOOT
console.log('\n== Die Suche nach dem Pointer-Wert 0x06007130 im 0BOOT:');
const pat = [0x06, 0x00, 0x71, 0x30];
for (let i = 0; i + 3 < b.length; i++) {
  if (b[i] === pat[0] && b[i+1] === pat[1] && b[i+2] === pat[2] && b[i+3] === pat[3]) console.log('  @0x' + i.toString(16));
}
// 3) Die Bit-Leser-Signatur: die Regionen mit AND #imm,R0 (0xC9xx) + SHLL (0x4000) + TST #imm,R0 (0xC8xx)
console.log('\n== Die Bit-Leser-Regionen (AND #imm + TST #imm + SHLL in den 256-B-Fenstern):');
const winSize = 256;
const scores = [];
for (let off = 0; off + winSize < b.length; off += 2) {
  let score = 0;
  for (let k = 0; k < winSize; k += 2) {
    const word = (b[off + k] << 8) | b[off + k + 1];
    if ((word & 0xff00) === 0xc900) score += 2;      // AND #imm,R0
    if ((word & 0xff00) === 0xc800) score += 2;      // TST #imm,R0
    if (word === 0x4000) score += 1;                 // SHLL
    if ((word & 0xff00) === 0x8800) score += 1;      // CMP/EQ #imm,R0
  }
  if (score > 8) scores.push({ off, score });
}
scores.sort((a, b2) => b2.score - a.score);
console.log('Top-10: ');
for (const s of scores.slice(0, 10)) console.log('  @0x' + s.off.toString(16) + ' (' + s.off + ') score=' + s.score);
