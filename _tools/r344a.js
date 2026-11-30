// r344a.js — die 185-Byte-Region 0x2618E..0x26246 genau ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.004');
const b = DE.readFile('D_SAVIOR/PROGRAM.004');
const from = 0x26150, to = 0x26270;
console.log("EU:");
for (let p = from; p < to; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = a[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
console.log("DE:");
for (let p = from; p < to; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = b[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
// Wo genau weichen sie ab?
let first = -1, last = -1, n = 0;
for (let p = 0x26000; p < 0x27100; p++) if (a[p] !== b[p]) { n++; if (first < 0) first = p; last = p; }
console.log('\nAbweichungen 0x26000..0x27100: ' + n + ' Bytes, 0x' + first.toString(16) + '..0x' + last.toString(16));
