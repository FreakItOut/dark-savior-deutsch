// r223c.js — EU vs FR: PROGRAM.514/515 Kopfseiten vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
for (const f of ['514', '515']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('\n===== PROGRAM.' + f + '  EU ' + a.length + ' / FR ' + b.length);
  for (let p = 0; p < 0xC0; p += 16) {
    const ra = [...a.slice(p, p + 16)].map(x => x.toString(16).padStart(2, '0')).join(' ');
    const rb = [...b.slice(p, p + 16)].map(x => x.toString(16).padStart(2, '0')).join(' ');
    console.log(p.toString(16).padStart(4, '0') + '  ' + ra + '   |  ' + rb + (ra === rb ? '' : '  *'));
  }
  // diff-Verteilung in 0x400er Blöcken
  const blocks = [];
  for (let p = 0; p < Math.min(a.length, b.length); p += 0x400) {
    let d = 0;
    for (let i = p; i < Math.min(p + 0x400, a.length); i++) if (a[i] !== b[i]) d++;
    blocks.push(d);
  }
  console.log('Diff je 0x400-Block: ' + blocks.map(x => x).join(','));
}
