// r720a.js — Ladeadresse von PROGRAM.506 bestimmen (Literal auf die Menue-Tabelle 0x24D04)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.506');
const targets = [0x24d04, 0x2543e, 0x2545c];
function findU32(v) {
  const pat = Buffer.alloc(4); pat.writeUInt32BE(v >>> 0);
  const hits = [];
  let i = -1;
  while ((i = d.indexOf(pat, i + 1)) >= 0) hits.push(i);
  return hits;
}
for (const rel of targets) {
  const found = [];
  for (let base = 0x00200000; base < 0x00300000; base += 0x1000) {
    const h = findU32(base + rel);
    if (h.length) found.push(['0x' + base.toString(16), h]);
  }
  for (let base = 0x06000000; base < 0x06100000; base += 0x1000) {
    const h = findU32(base + rel);
    if (h.length) found.push(['0x' + base.toString(16), h]);
  }
  console.log('Tabelle 0x' + rel.toString(16) + ': ' + (found.map(([b, h]) => b + ' @' + h.map((x) => '0x' + x.toString(16)).join(',')).join('  ') || '-'));
}
