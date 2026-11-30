// r723a.js — Literale in PROGRAM.506 ausserhalb des Moduls (Font-/Pufferzeiger?)
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM506.bin');
const BASE = 0x06030000, END = BASE + d.length;
const hist = new Map();
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x06000000 && v < 0x06100000 && !(v >= BASE && v < END)) {
    const page = v & 0xFFFFF000;
    hist.set(page, (hist.get(page) || 0) + 1);
  }
  if (v >= 0x00200000 && v < 0x00300000) {
    const page = v & 0xFFFFF000;
    hist.set(page, (hist.get(page) || 0) + 1);
  }
}
console.log('Zielseiten (Anzahl Literale):');
for (const [pg, n] of [...hist].sort((a, b) => b[1] - a[1]).slice(0, 15)) {
  console.log('  0x' + (pg >>> 0).toString(16) + '  (' + n + ')');
}
