// wide_sonder.js — rohe 16-Bit-Codepunkte der FR-Sonderzeichen in 506
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.506'), F = fr.readFile('D_SAVIOR/PROGRAM.506');

function dump16(b, st, en, tag) {
  let s = tag + ': ';
  for (let o = st; o < en; o += 2) {
    const v = (b[o] << 8) | b[o + 1];
    s += v.toString(16).padStart(4, '0') + (v >= 0x20 && v < 0x7f ? '[' + String.fromCharCode(v) + ']' : '') + ' ';
  }
  console.log(s);
}
// "l1espace" @151848 Bereich FR und EU-Gegenstück @151850
dump16(A, 151848, 151896, 'EU @151848 use...eq');
dump16(F, 151846, 151894, 'FR @151846 liberer de l1espace');
// "Parall-le" FR @152080
dump16(A, 152096, 152124, 'EU @152096 Parallel');
dump16(F, 152078, 152106, 'FR @152078 Parall-le');
// "Voulez7vous" FR @152008
dump16(F, 152006, 152080, 'FR @152006 Voulez7-vous effacer');
// "NOUV8 DONNEES" FR @151232
dump16(F, 151230, 151262, 'FR @151230 NOUV8 DONNEES');
// FR Start @150788
dump16(A, 150786, 150862, 'EU @150786 RStart');
dump16(F, 150784, 150860, 'FR @150784 BDemarrer');
