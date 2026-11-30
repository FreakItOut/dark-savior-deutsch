// comphead.js — Dateiniveau-Header-Forensik: EU-vs-FR diff-Grenzen + Header-Dumps
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const labels = ['0BOOT.BIN'].concat([381,396,397,398,438,439,495,496,505,506,507,508,509,514,515,517].map(n => 'D_SAVIOR/PROGRAM.' + n));

function runs(a, b) {
  // erste + letzte Differenz + diff-Run-Liste (max 20 Runs, Mindestlänge 4)
  const R = []; let i = 0; const n = Math.min(a.length, b.length);
  while (i < n) {
    if (a[i] !== b[i]) {
      const st = i;
      while (i < n && a[i] !== b[i]) i++;
      R.push([st, i - st]);
    } else i++;
  }
  if (a.length !== b.length) R.push([Math.min(a.length,b.length), Math.abs(a.length-b.length)]);
  return R;
}

for (const lab of labels) {
  let A, B;
  try { A = eu.readFile(lab); } catch (e) { continue; }
  try { B = fr.readFile(lab); } catch (e) { B = null; }
  const line = [lab.padEnd(20), 'len ' + String(A.length).padStart(7)];
  if (B && B.length === A.length) {
    const R = runs(A, B);
    const total = R.reduce((s, r) => s + r[1], 0);
    line.push('diffB ' + total, 'runs ' + R.length);
    if (R.length) line.push('first [' + R.slice(0, 3).map(r => r[0] + '+' + r[1]).join(' ') + ']', 'last [' + R[R.length - 1][0] + '+' + R[R.length - 1][1] + ']');
  } else if (B) line.push('FR-len=' + B.length);
  else line.push('(FR fehlt)');
  console.log(line.join('  '));
}
// Header der ersten 32 Bytes je Interesting-Datei
console.log('\nErste 32 Bytes (EU):');
function hex(b, o, n) { let s = ''; for (let k = 0; k < n && o + k < b.length; k++) s += b[o + k].toString(16).padStart(2, '0') + ' '; return s; }
for (const lab of labels) {
  const A = eu.readFile(lab);
  console.log(lab.padEnd(20), hex(A, 0, 32));
}
