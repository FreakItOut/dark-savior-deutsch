// r453a.js — Sektoren von PROGRAM.496 in WRAM-H/WRAM-L suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
for (const tag of ['buch2']) {
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const whs = fs.readFileSync('_work/' + tag + '_wramh_sw.bin');
  console.log('=== ' + tag);
  for (const [nm, w] of [['H', wh], ['H-sw', whs], ['L', wl]]) {
    const hits = [];
    for (let o = 0; o + 2048 <= d.length; o += 2048) {
      const i = w.indexOf(d.slice(o, o + 2048));
      if (i >= 0) hits.push([o, i]);
    }
    console.log('  WRAM-' + nm + ': ' + hits.length + ' Sektoren' + (hits.length ? '  z.B. Datei 0x' + hits[0][0].toString(16) + ' -> 0x' + hits[0][1].toString(16) : ''));
  }
}
