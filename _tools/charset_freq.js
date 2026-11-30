// charset_freq.js — Glyph-Code-Histogramme (>=0x80) der FR-Dialogregionen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const regions = [
  ['505 @33053..36010 (FR-Script)', 'D_SAVIOR/PROGRAM.505', 33053, 36010],
  ['507 body @8134..79242', 'D_SAVIOR/PROGRAM.507', 8134, 79242],
  ['496 @175761..198461', 'D_SAVIOR/PROGRAM.496', 175761, 198461],
  ['381 @52462..194195', 'D_SAVIOR/PROGRAM.381', 52462, 194195],
];

for (const [tag, lab, st, en] of regions) {
  const A = eu.readFile(lab), F = fr.readFile(lab);
  const hE = new Array(256).fill(0), hF = new Array(256).fill(0);
  for (let o = st; o < en && o < A.length; o++) { hE[A[o]]++; if (o < F.length) hF[F[o]]++; }
  const top = (h, n) => h.map((c, v) => [v, c]).filter(x => x[0] >= 0x80).sort((x, y) => y[1] - x[1]).slice(0, n);
  const tE = top(hE, 16), tF = top(hF, 16);
  const totE = tE.reduce((s, x) => s + x[1], 0), totF = tF.reduce((s, x) => s + x[1], 0);
  console.log('=== ' + tag + '   (>=0x80: EU ' + totE + ' B, FR ' + totF + ' B)');
  console.log('  EU top: ' + tE.map(x => x[0].toString(16) + ':' + x[1]).join(' '));
  console.log('  FR top: ' + tF.map(x => x[0].toString(16) + ':' + x[1]).join(' '));
  // Anteil >=0x80 in beiden
  let cE = 0, cF = 0;
  for (let o = st; o < en && o < A.length; o++) { if (A[o] >= 0x80) cE++; if (o < F.length && F[o] >= 0x80) cF++; }
  console.log('  Anteil: EU ' + (cE / (Math.min(en, A.length) - st) * 100).toFixed(1) + '%   FR ' + (cF / (Math.min(en, F.length) - st) * 100).toFixed(1) + '%');
}
