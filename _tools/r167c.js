// r167c.js — Code-Regionen nach Bit-Operations-Dichte ranken (Huffman-Decoder-Kandidaten)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const SZ = p4.length;

// SH2-Opcode-Klassen fuer Bit-Operationen
function isBitOp(w) {
  const hi = (w >> 8) & 0xFF, lo = w & 0xFF;
  const n = (w >> 8) & 0xF;
  // SHLL/SHAL = 0100nnnn0000...., SHLR/SHAR = 0100nnnn0001....
  if (n === 4 && (w & 0xF0) === 0x00) return true;   // 0x4n0x = SHLL/SHAL
  if (n === 4 && (w & 0xF0) === 0x10) return true;   // 0x4n1x = SHLR/SHAR
  // ROTL/ROTR = 0100nnnn0010/0011
  if (n === 4 && ((w & 0xF0) === 0x20 || (w & 0xF0) === 0x30)) return true;
  // SHLL2/8, SHLR2/8 = 0x4n08/0x4n18/0x4n28/0x4n38
  if ((w & 0xF000) === 0x4000 && ((w & 0xFF) === 0x08 || (w & 0xFF) === 0x18 || (w & 0xFF) === 0x28 || (w & 0xFF) === 0x38)) return true;
  // TST #imm,R0 = 0xC8xx ; TST Rm,Rn = 0x2nxx
  if (hi === 0xC8) return true;
  if (n === 2 && ((w & 0xF0) === 0x00)) return true;  // 0x2n0x = TST Rm,Rn
  // BF/BT/BFS/BTS = 0x89xx/0x8Bxx/0x8Dxx/0x8Fxx
  if (hi === 0x89 || hi === 0x8B || hi === 0x8D || hi === 0x8F) return true;
  return false;
}
const W = 0x100; // Fenster
const res = [];
for (let s = 0; s + W <= SZ; s += W) {
  let c = 0, tot = 0;
  for (let o = s; o + 1 < s + W; o += 2) { tot++; if (isBitOp((p4[o] << 8) | p4[o + 1])) c++; }
  res.push({ s, ratio: c / tot, c });
}
res.sort((a, b) => b.ratio - a.ratio);
console.log('=== Top-15 Fenster (0x100) nach Bit-Operations-Anteil ===');
for (const r of res.slice(0, 15)) console.log('  0x' + r.s.toString(16) + ': ' + (100 * r.ratio).toFixed(0) + '% (' + r.c + '/' + (W / 2) + ')  [RAM 0x' + (0x292000 + r.s).toString(16) + ']');
console.log('Durchschnitt: ' + (100 * res.reduce((a, x) => a + x.ratio, 0) / res.length).toFixed(1) + '%');
