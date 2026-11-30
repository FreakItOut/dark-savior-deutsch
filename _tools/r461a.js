// r461a.js — Ist 0BOOT (resident) im WRAM-H? Beide Byte-Reihenfolgen, Basis-Histogramm
const fs = require('fs');
const boot = fs.readFileSync('_work/0BOOT_eu.bin');
for (const tag of ['buch2']) {
  for (const f of ['buch2_wramh.bin', 'buch2_wramh_sw.bin']) {
    const w = fs.readFileSync('_work/' + f);
    const hist = new Map();
    let hits = 0, total = 0;
    for (let o = 0; o + 64 <= boot.length; o += 2048) {
      total++;
      const i = w.indexOf(boot.slice(o, o + 64));
      if (i >= 0) { hits++; const b = i - o; hist.set(b, (hist.get(b) || 0) + 1); }
    }
    console.log(f + ': 0BOOT-Proben ' + hits + '/' + total);
    for (const [b, n] of [...hist].sort((x, y) => y[1] - x[1]).slice(0, 3)) {
      if (n >= 2) console.log('   Basis 0x' + (0x06000000 + b).toString(16) + ' (' + n + ')');
    }
  }
}
