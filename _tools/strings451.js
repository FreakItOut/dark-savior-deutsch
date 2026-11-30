// strings451.js — PROGRAM.451: alle ASCII-Strings auslesen!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const b = eu.readFile('D_SAVIOR/PROGRAM.451');
console.log('PROGRAM.451: ' + b.length + ' B');

// ASCII-Strings >= 6 Zeichen
let cur = null;
for (let i = 0; i < b.length; i++) {
  const c = b[i];
  if (c >= 0x20 && c < 0x7f) {
    if (!cur) cur = { st: i, s: '' };
    cur.s += String.fromCharCode(c);
  } else {
    if (cur && cur.s.length >= 6) console.log('@' + cur.st + ': "' + cur.s + '"');
    cur = null;
  }
}
if (cur && cur.s.length >= 6) console.log('@' + cur.st + ': "' + cur.s + '"');
