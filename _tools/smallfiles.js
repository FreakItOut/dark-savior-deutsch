// smallfiles.js — Die Mini-Files 491/492/493: EU↔FR-Diff + Dump + Known-Plaintext
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

for (const n of ['491', '492', '493']) {
  const E = eu.readFile('D_SAVIOR/PROGRAM.' + n), F = fr.readFile('D_SAVIOR/PROGRAM.' + n), J = jp.readFile('D_SAVIOR/PROGRAM.' + n);
  console.log('=== PROGRAM.' + n + ': EU=' + E.length + ' FR=' + F.length + ' JP=' + J.length);
  const n3 = Math.min(E.length, F.length, J.length);
  let dEF = 0, dFJ = 0, dEJ = 0;
  for (let i = 0; i < n3; i++) { if (E[i] !== F[i]) dEF++; if (F[i] !== J[i]) dFJ++; if (E[i] !== J[i]) dEJ++; }
  console.log('  diffB: EU↔FR=' + dEF + '  FR↔JP=' + dFJ + '  EU↔JP=' + dEJ);
  function dh(b, tag) {
    console.log('  -- ' + tag);
    for (let o = 0; o < Math.min(256, b.length); o += 16) {
      let s = '    ' + String(o).padStart(4) + ' ';
      for (let k = o; k < o + 16 && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
      console.log(s);
    }
  }
  dh(E, 'EU-Kopf');
  dh(F, 'FR-Kopf');
  dh(J, 'JP-Kopf');
}
