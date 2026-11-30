// r440a.js — Wo ist PROGRAM.505 im RAM geladen? (Ladeadresse bestimmen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p505 = F.readFile('D_SAVIOR/PROGRAM.505');
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  console.log('\n=== ' + tag);
  // Suche lange zusammenhaengende Uebereinstimmung: Proben aus 505 an versetzten Stellen
  const cands = new Map();
  for (const o of [0x100, 0x1000, 0x2000, 0x4000, 0x8000, 0x10000, 0x20000]) {
    if (o + 64 > p505.length) continue;
    const pat = p505.slice(o, o + 64);
    let i = wl.indexOf(pat);
    while (i >= 0) { cands.set(i - o, (cands.get(i - o) || 0) + 1); i = wl.indexOf(pat, i + 1); }
  }
  for (const [base, cnt] of [...cands].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    console.log('  WRAM-L Basis 0x' + (0x200000 + base).toString(16) + '  (Treffer ' + cnt + ')');
  }
}
