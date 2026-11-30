// r445a.js — Ist PROGRAM.004 in den Buch-States geladen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = F.readFile('D_SAVIOR/PROGRAM.004');
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  console.log('\n=== ' + tag);
  for (const [nm, w] of [['WRAM-L', wl], ['WRAM-H', wh]]) {
    // Proben aus PROGRAM.004
    const hist = new Map();
    for (let o = 0; o + 64 <= p4.length; o += 1024) {
      const i = w.indexOf(p4.slice(o, o + 64));
      if (i >= 0) { const b = i - o; hist.set(b, (hist.get(b) || 0) + 1); }
    }
    const best = [...hist].sort((x, y) => y[1] - x[1]).slice(0, 3);
    for (const [b, n] of best) {
      const base = nm === 'WRAM-L' ? 0x200000 : 0x06000000;
      console.log('  ' + nm + ' Basis 0x' + (base + b).toString(16) + '  (' + n + ' Proben von ' + Math.ceil(p4.length / 1024) + ')');
    }
  }
}
