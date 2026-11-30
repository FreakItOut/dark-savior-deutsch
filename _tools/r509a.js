// r509a.js — Wer referenziert FUN_0029D1C4 / FUN_0029F3A0?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
for (const t of [0x29d1c4, 0x29f3a0, 0x2a1f5c, 0x2a9b00]) {
  const pat = Buffer.alloc(4); pat.writeUInt32BE(t);
  const hits = [];
  let i = -1;
  while ((i = d.indexOf(pat, i + 1)) >= 0) hits.push(i);
  console.log('0x' + t.toString(16) + ': ' + (hits.map((x) => '0x' + x.toString(16) + ' (RAM 0x' + (0x292000 + x).toString(16) + ')').join(', ') || '-'));
}
