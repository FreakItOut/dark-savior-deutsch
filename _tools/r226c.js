// r226c.js — ASCII-Strings in 0BOOT.BIN (Titelmenue?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/0BOOT.BIN');
console.log('0BOOT.BIN ' + d.length + ' B');
let s = '', st = 0, n = 0;
for (let i = 0; i < d.length; i++) {
  const b = d[i];
  if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
  else { if (s.length >= 5) { console.log('0x' + st.toString(16).padStart(6, '0') + ': ' + JSON.stringify(s)); n++; } s = ''; }
}
console.log('Strings >=5: ' + n);
