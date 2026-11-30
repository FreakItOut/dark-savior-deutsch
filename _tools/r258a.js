// r258a.js — Umgebung der Texttabelle und FR-Aenderung bei 0x3240
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
function dd(d, lo, hi, tag) {
  console.log('\n=== ' + tag + ' 0x' + lo.toString(16) + '..0x' + hi.toString(16));
  for (let p = lo; p < hi; p += 16) {
    const r = d.slice(p, p + 16);
    console.log('  ' + p.toString(16).padStart(6, '0') + '  ' + [...r].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...r].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
  }
}
dd(a, 0x25420, 0x254c0, 'EU');
dd(b, 0x25420, 0x254c0, 'FR');
dd(a, 0x3220, 0x3280, 'EU');
dd(b, 0x3220, 0x3280, 'FR');
