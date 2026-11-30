// r444a.js — Welche Datei ist am Stueck geladen? (Basis-Histogramm)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const candidates = ['PROGRAM.490', 'PROGRAM.491', 'PROGRAM.492', 'PROGRAM.493', 'PROGRAM.494', 'PROGRAM.495', 'PROGRAM.496', 'PROGRAM.505', 'PROGRAM.506', 'PROGRAM.514', 'PROGRAM.515'];
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  console.log('\n=== ' + tag);
  for (const n of candidates) {
    let d;
    try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
    for (const [wn, w] of [['L', wl], ['H', wh]]) {
      const hist = new Map();
      for (let o = 0; o + 48 <= d.length; o += 256) {
        const i = w.indexOf(d.slice(o, o + 48));
        if (i >= 0) { const b = i - o; hist.set(b, (hist.get(b) || 0) + 1); }
      }
      const best = [...hist].sort((x, y) => y[1] - x[1])[0];
      if (best && best[1] >= 2) {
        const base = wn === 'L' ? 0x200000 : 0x06000000;
        console.log('  ' + n + ' in WRAM-' + wn + ': Basis 0x' + (base + best[0]).toString(16) + '  (' + best[1] + ' Proben)');
      }
    }
  }
}
