// r502a.js — Wer referenziert die Item-Tabelle (0x2A9B00) / Datensaetze (0x2AD9BA)?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const targets = [0x2a9b00, 0x2ad9ba, 0x2a9b50, 0x2a9c00, 0x2ada00];
for (const t of targets) {
  const pat = Buffer.alloc(4);
  pat.writeUInt32BE(t);
  const hits = [];
  let i = -1;
  while ((i = d.indexOf(pat, i + 1)) >= 0) hits.push(i);
  console.log('0x' + t.toString(16) + ': ' + (hits.map((x) => '0x' + x.toString(16)).join(', ') || '-'));
}
// Alle u32 im Bereich 0x2A9000..0x2B0000 (Verweise auf Itemdaten)
const hits = [];
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x2a9000 && v < 0x2b0000) hits.push([p, v]);
}
console.log('\nu32-Verweise auf 0x2A9000..0x2B0000: ' + hits.length);
for (const [p, v] of hits.slice(0, 20)) console.log('   @0x' + p.toString(16) + ' -> 0x' + v.toString(16));
