// dialogmap.js — 496-Haupttabelle @178437+ parsen: (index, cell)-Paare + die 514-Char-Bridge
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E6 = eu.readFile('D_SAVIOR/PROGRAM.496'), F6 = fr.readFile('D_SAVIOR/PROGRAM.496');

// Tabelle @178437..198462: stride-4-Paare. Teste BE16 und LE16, beide Feld-Reihenfolgen
const ST = 178437, EN = 198462;
function parsePairs(b, st, en, fmt) {
  // fmt: 0 = [i0 i1 c0 c1] als BE16 (i, c); 1 = LE16; 2 = [c, i]-Reihenfolge
  const pairs = [];
  for (let o = st; o + 3 < en; o += 4) {
    let a, c;
    if (fmt === 0) { a = (b[o] << 8) | b[o + 1]; c = (b[o + 2] << 8) | b[o + 3]; }
    else if (fmt === 1) { a = b[o] | (b[o + 1] << 8); c = b[o + 2] | (b[o + 3] << 8); }
    else if (fmt === 2) { c = (b[o] << 8) | b[o + 1]; a = (b[o + 2] << 8) | b[o + 3]; }
    else { c = b[o] | (b[o + 1] << 8); a = b[o + 2] | (b[o + 3] << 8); }
    pairs.push([a, c, o]);
  }
  return pairs;
}
// Ein gut parsebares Format = index monoton ascendierend (die Enumeration!)
for (const fmt of [0, 1, 2, 3]) {
  const P = parsePairs(E6, ST, Math.min(ST + 4000, EN), fmt);
  // Monotonie-Check der ersten Komponente
  let asc = 0, tot = 0;
  for (let i = 1; i < P.length; i++) { tot++; if (P[i][0] > P[i - 1][0]) asc++; }
  console.log('fmt' + fmt + ': asc=' + asc + '/' + tot + '  erste 12: ' + P.slice(0, 12).map(p => p[0].toString(16) + '/' + p[1].toString(16)).join(' '));
}
