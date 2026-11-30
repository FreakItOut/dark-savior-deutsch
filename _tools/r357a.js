// r357a.js — Bankkopf von PROGRAM.507 ansehen und mit Stage-Dateien vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
function dump(buf, from, to, tag) {
  console.log('\n== ' + tag + ' 0x' + from.toString(16) + '..0x' + to.toString(16) + '  (len 0x' + buf.length.toString(16) + ')');
  for (let p = from; p < Math.min(to, buf.length); p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = buf[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
const B = F.readFile('D_SAVIOR/PROGRAM.507');
dump(B, 0x1f80, 0x2080, 'PROGRAM.507');
for (const n of ['PROGRAM.011', 'PROGRAM.056', 'PROGRAM.008', 'PROGRAM.325', 'PROGRAM.440']) {
  let d;
  try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
  dump(d, 0, 0x80, n);
}
