// r442a.js — Welche Bank liegt bei 0x2B9000 in den Buch-States?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const off = 0x2b9000 - 0x200000;
  console.log('\n=== ' + tag + '  RAM 0x2B9000:');
  for (let p = off; p < off + 0x40; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = wl[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + h + ' ' + s);
  }
  // Vergleich mit Bankkoepfen
  for (const n of ['PROGRAM.507', 'PROGRAM.508', 'PROGRAM.509', 'PROGRAM.517']) {
    const b = F.readFile('D_SAVIOR/' + n);
    const head = b.slice(0, 0x40);
    let same = 0;
    for (let k = 0; k < 0x40; k++) if (wl[off + k] === head[k]) same++;
    console.log('   vs ' + n + ': ' + same + '/64 Bytes gleich');
  }
}
