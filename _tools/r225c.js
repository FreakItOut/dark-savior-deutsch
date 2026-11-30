// r225c.js — FR/EU 514 Datenbereich ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.514');
const b = FR.readFile('D_SAVIOR/PROGRAM.514');
for (const off of [0x1000, 0x6000, 0x6900]) {
  for (const [tag, d] of [['EU', a], ['FR', b]]) {
    console.log('\n--- ' + tag + ' 0x' + off.toString(16));
    for (let p = off; p < off + 0x100; p += 16) {
      const row = d.slice(p, p + 16);
      console.log(p.toString(16).padStart(6, '0') + '  ' + [...row].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...row].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
    }
  }
}
