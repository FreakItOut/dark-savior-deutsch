// r221b.js — PROGRAM.514/515 Kopf und Anfang ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function dump(path, lo, hi) {
  const d = F.readFile(path);
  hi = Math.min(hi, d.length);
  console.log('\n=== ' + path + '  0x' + lo.toString(16) + '..0x' + hi.toString(16) + '  (Gesamt ' + d.length + ')');
  for (let p = lo; p < hi; p += 16) {
    const row = d.slice(p, Math.min(p + 16, hi));
    const hex = [...row].map(b => b.toString(16).padStart(2, '0')).join(' ');
    const asc = [...row].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join('');
    console.log(p.toString(16).padStart(6, '0') + '  ' + hex.padEnd(48) + '  ' + asc);
  }
}
dump('D_SAVIOR/PROGRAM.514', 0, 0x120);
dump('D_SAVIOR/PROGRAM.515', 0, 0x120);
