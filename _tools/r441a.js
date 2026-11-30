// r441a.js — Wo liegen die PROGRAM.496-Treffer im WRAM-H? (Ladeadresse?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p = F.readFile('D_SAVIOR/PROGRAM.496');
const wh = fs.readFileSync('_work/buch2_wramh.bin');
const map = new Map();
for (let o = 0; o + 48 <= p.length; o += 32) {
  const i = wh.indexOf(p.slice(o, o + 48));
  if (i >= 0) {
    const base = i - o;
    map.set(base, (map.get(base) || 0) + 1);
  }
}
console.log('Kandidaten-Basen (WRAM-H):');
for (const [b, n] of [...map].sort((x, y) => y[1] - x[1]).slice(0, 10)) {
  console.log('  Basis = Datei 0x' + (0x06000000 + b).toString(16) + '  Treffer ' + n);
}
// Auch fuer 514/515/505
for (const n of ['PROGRAM.514', 'PROGRAM.515', 'PROGRAM.505']) {
  const d = F.readFile('D_SAVIOR/' + n);
  const m2 = new Map();
  for (let o = 0; o + 48 <= d.length; o += 64) {
    const i = wh.indexOf(d.slice(o, o + 48));
    if (i >= 0) { const b = i - o; m2.set(b, (m2.get(b) || 0) + 1); }
  }
  const best = [...m2].sort((x, y) => y[1] - x[1])[0];
  console.log(n + ': ' + (best ? 'Basis 0x' + (0x06000000 + best[0]).toString(16) + ' (' + best[1] + ')' : '-'));
}
