// r473a.js — PROGRAM.439: Item-Texte ansehen (ASCII-Bereich 0x28800..0x29300)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.439');
for (let p = 0x287c0; p < 0x29340; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('0x' + p.toString(16) + '  ' + h + ' ' + s);
}
