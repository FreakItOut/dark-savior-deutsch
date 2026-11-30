// r239f.js — OTHR 16-Bit-swappen und erneut suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/ss5_othr.bin');
const sw = Buffer.from(ram);
for (let i = 0; i + 1 < sw.length; i += 2) { const t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t; }
fs.writeFileSync('_work/ss5_othr_swapped.bin', sw);

const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function probe(tag, F, bufName, offs) {
  const buf = F.readFile(bufName);
  for (const o of offs) {
    if (o + 24 > buf.length) continue;
    const i = sw.indexOf(buf.slice(o, o + 24));
    if (i >= 0) console.log(tag + ' ' + bufName + '@0x' + o.toString(16) + ' -> OTHR 0x' + i.toString(16) + '  (RAM 0x' + (0x200000 + i).toString(16) + ' wenn Basis 0x200000)');
  }
}
for (const [tag, F] of [['DE', DE], ['EU', EU], ['FR', FR]]) {
  for (const f of ['PROGRAM.507', 'PROGRAM.509', 'PROGRAM.004', 'PROGRAM.517', 'PROGRAM.508']) {
    probe(tag, F, 'D_SAVIOR/' + f, [0x1000, 0x3000, 0x9000, 0x20000, 0x256E4, 0x30000]);
  }
}
// ASCII-Suche im geswappten RAM
for (const t of ['Rose', 'Mysterious', 'Lavian', 'Blue', 'DATA', 'POINT']) {
  const n = Buffer.from(t, 'latin1');
  const i = sw.indexOf(n);
  console.log('ASCII ' + t + ': ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
}
