// r654a.js — Wer nutzt die 8x12-Font-Deskriptoren (0x2A774C / 0x2A7738)?
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM004.bin');
for (const t of [0x2a774c, 0x2a7738, 0x2a7774, 0x2a7bdc]) {
  const pat = Buffer.alloc(4); pat.writeUInt32BE(t);
  const hits = [];
  let i = -1;
  while ((i = d.indexOf(pat, i + 1)) >= 0) hits.push(i);
  console.log('0x' + t.toString(16) + ': ' + (hits.map((x) => '0x' + x.toString(16) + ' (RAM 0x' + (0x292000 + x).toString(16) + ')').join(', ') || '-'));
}
