// r224a.js — Tabellen mit konstanter Schrittweite in 514/515 finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function runs(d, label) {
  // u16 BE mit konstanter Differenz suchen
  let best = null;
  for (let p = 0; p + 4 < d.length; p++) {
    const step = d.readUInt16BE(p + 2) - d.readUInt16BE(p);
    if (step <= 0 || step > 0x400) continue;
    let n = 1;
    while (p + (n + 1) * 2 + 2 <= d.length && d.readUInt16BE(p + n * 2) - d.readUInt16BE(p + (n - 1) * 2) === step) n++;
    if (!best || n > best.n) best = { p, n, step, first: d.readUInt16BE(p) };
  }
  console.log(label + ': laengste konstante u16-Folge @0x' + best.p.toString(16) + '  n=' + best.n +
    '  step=0x' + best.step.toString(16) + '  erster=0x' + best.first.toString(16) + '  letzter=0x' + (best.first + (best.n - 1) * best.step).toString(16));
  return best;
}
for (const f of ['514', '515']) {
  for (const [tag, F] of [['EU', EU], ['FR', FR]]) {
    const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
    const b = runs(d, tag + ' ' + f);
    // Daten am Ziel des ersten Eintrags ansehen
    const target = b.first; // Datei-Offset? oder relativ?
    for (const base of [0, 0x80, 0xA0]) {
      const o = base + target;
      if (o + 32 < d.length) console.log('    ab 0x' + o.toString(16) + ' (base 0x' + base.toString(16) + '): ' + [...d.slice(o, o + 32)].map(x => x.toString(16).padStart(2, '0')).join(' '));
    }
  }
}
