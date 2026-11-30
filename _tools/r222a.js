// r222a.js — alle ASCII-Strings in PROGRAM.439 (item table?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.439');
console.log('Groesse ' + d.length);
let s = '', st = 0, n = 0;
for (let i = 0; i < d.length; i++) {
  const b = d[i];
  if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
  else { if (s.length >= 3) { console.log('0x' + st.toString(16).padStart(5, '0') + ': ' + JSON.stringify(s)); n++; } s = ''; }
}
console.log('Strings: ' + n);
