// r446a.js — Ist 0BOOT im WRAM-H (Basis 0x06004000)?
const fs = require('fs');
const boot = fs.readFileSync('_work/0BOOT_eu.bin');
for (const tag of ['buch1', 'buch2']) {
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  let ok = 0, total = 0;
  const bases = new Map();
  for (let o = 0; o + 64 <= boot.length; o += 4096) {
    total++;
    const i = wh.indexOf(boot.slice(o, o + 64));
    if (i >= 0) { ok++; const b = i - o; bases.set(b, (bases.get(b) || 0) + 1); }
  }
  console.log(tag + ': 0BOOT-Proben ' + ok + '/' + total);
  for (const [b, n] of [...bases].sort((x, y) => y[1] - x[1]).slice(0, 3)) {
    console.log('   Basis 0x' + (0x06000000 + b).toString(16) + ' (' + n + ')');
  }
}
