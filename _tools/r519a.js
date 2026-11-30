// r519a.js — PROGRAM.506: Ladeadresse bestimmen (Literale)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.506');
console.log('PROGRAM.506: ' + d.length + ' B (0x' + d.length.toString(16) + ')');
const hist = new Map();
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x00200000 && v < 0x00300000) {
    const page = v & 0xFFFF0000;
    hist.set(page, (hist.get(page) || 0) + 1);
  }
}
console.log('Haeufige Zielseiten (u32):');
for (const [pg, n] of [...hist].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
  console.log('   0x' + (pg >>> 0).toString(16) + 'xxxx  (' + n + ')');
}
// Zeiger nahe der Menue-Tabelle?
for (const rel of [0x24d04, 0x2545c]) {
  for (const base of [0x292000, 0x2b9000, 0x2a0000, 0x2d0000]) {
    const pat = Buffer.alloc(4); pat.writeUInt32BE((base + rel) >>> 0);
    const i = d.indexOf(pat);
    if (i >= 0) console.log('Treffer: Basis 0x' + base.toString(16) + ' + 0x' + rel.toString(16) + ' -> Datei 0x' + i.toString(16));
  }
}
