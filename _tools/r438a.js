// r438a.js — Sind Buch-Fonts (514/515) in den States geladen? (viele Proben)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  console.log('\n=== ' + tag);
  for (const n of ['PROGRAM.514', 'PROGRAM.515', 'PROGRAM.496', 'PROGRAM.505', 'PROGRAM.506']) {
    let d;
    try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
    let hl = 0, hh = 0, total = 0;
    for (let o = 0; o + 32 <= d.length; o += 512) {
      total++;
      if (wl.indexOf(d.slice(o, o + 32)) >= 0) hl++;
      if (wh.indexOf(d.slice(o, o + 32)) >= 0) hh++;
    }
    console.log('  ' + n + ': WRAM-L ' + hl + '/' + total + '  WRAM-H ' + hh + '/' + total);
  }
}
