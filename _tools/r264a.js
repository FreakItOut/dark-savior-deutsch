// r264a.js — Tabelle bei 0x22BD0 (FR hat sie angepasst)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
for (const [tag, d] of [['EU', a], ['FR', b]]) {
  console.log('\n=== ' + tag + ' 0x22bc0..0x22c40');
  for (let p = 0x22bc0; p < 0x22c40; p += 16) {
    const r = d.slice(p, p + 16);
    console.log('  ' + p.toString(16) + '  ' + [...r].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' +
      Array.from({ length: 8 }, (_, i) => d.readUInt16BE(p + i * 2).toString(16).padStart(4, '0')).join(' '));
  }
}
