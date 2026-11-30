// entropy.js — Byte-Histogramm & Rutsche-Statistik für Verdacht "komprimiert" vs "Skript"
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

function ent(b, st, en) {
  const h = new Array(256).fill(0); let n = 0;
  for (let i = st; i < en && i < b.length; i++) { h[b[i]]++; n++; }
  let E = 0; for (const c of h) if (c) { const p = c / n; E -= p * Math.log2(p); }
  // Top-5
  const top = h.map((c, v) => [v, c]).sort((a, b2) => b2[1] - a[1]).slice(0, 5).map(x => x[0].toString(16) + ':' + x[1] + '/' + n).join(' ');
  return 'H=' + E.toFixed(2) + ' bits/byte  top: ' + top;
}
for (const lab of ['D_SAVIOR/PROGRAM.050', 'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.400', 'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.513', 'D_SAVIOR/PROGRAM.516', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.512']) {
  const b = eu.readFile(lab);
  console.log(lab.padEnd(24) + ' 0-64k: ' + ent(b, 0, 65000));
  console.log(' '.repeat(24) + ' tail: ' + ent(b, Math.max(0, b.length - 60000), b.length));
}
