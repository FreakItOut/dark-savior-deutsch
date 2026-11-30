// r478a.js — PROGRAM.495 um 0x2421C: EU vs FR (ASCII-Text?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.495');
const b = FR.readFile('D_SAVIOR/PROGRAM.495');
for (let p = 0x241c0; p < 0x24500; p += 16) {
  let sa = '', sb = '';
  for (let k = 0; k < 16; k++) {
    const va = a[p + k], vb = b[p + k];
    sa += va >= 32 && va < 127 ? String.fromCharCode(va) : '.';
    sb += vb >= 32 && vb < 127 ? String.fromCharCode(vb) : '.';
  }
  console.log('0x' + p.toString(16) + '  EU ' + sa);
  console.log('   ' + ' '.repeat(8) + '  FR ' + sb);
}
