// r475a.js — PROGRAM.439 Item-Texte (0x28F00..0x292C0)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.439');
for (let p = 0x28f00; p < 0x292c0; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('0x' + p.toString(16) + '  ' + h + ' ' + s);
}
