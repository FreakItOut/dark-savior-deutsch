// charset_freq16.js — BE16-Wert-Histogramme der Dialogregionen (EU vs FR)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const regions = [
  ['505 @33053..36010', 'D_SAVIOR/PROGRAM.505', 33053, 36010],
  ['496 @175761..198461', 'D_SAVIOR/PROGRAM.496', 175761, 198461],
  ['514 @39..27566', 'D_SAVIOR/PROGRAM.514', 39, 27566],
  ['517 @5204..45364', 'D_SAVIOR/PROGRAM.517', 5204, 45364],
];

for (const [tag, lab, st, en] of regions) {
  const A = eu.readFile(lab), F = fr.readFile(lab);
  // BE16-Ausrichtung: teste gerade und ungerade, wähle die mit mehr Zeros auf High-Byte (FR)
  function h16(b, align) {
    const h = new Map();
    for (let o = st + align; o + 1 < en && o < b.length; o += 2) {
      const v = (b[o] << 8) | b[o + 1];
      h.set(v, (h.get(v) || 0) + 1);
    }
    return h;
  }
  // FR: wie viele High-Bytes sind 0 bei gerade Ausrichtung?
  let zE = 0, zF = 0, n = 0;
  for (let o = st; o + 1 < en && o < A.length; o += 2) { n++; if (A[o] === 0) zE++; if (F[o] === 0) zF++; }
  console.log('=== ' + tag + '  (Paircount ' + n + ')  HighByte=0: EU ' + (zE / n * 100).toFixed(1) + '%  FR ' + (zF / n * 100).toFixed(1) + '%');
  const fmt = (h, m) => [...h].sort((x, y) => y[1] - x[1]).slice(0, m).map(x => (x[0] < 0x100 ? x[0].toString(16).padStart(3, '0') : x[0].toString(16)) + ':' + x[1]).join(' ');
  console.log('  EU BE16 top: ' + fmt(h16(A, 0), 24));
  console.log('  FR BE16 top: ' + fmt(h16(F, 0), 24));
  // und ungerade Ausrichtung (falls EU-Stream 1-Byte-Offsets hat)
  console.log('  EU BE16(top,align1): ' + fmt(h16(A, 1), 12));
  console.log('  FR BE16(top,align1): ' + fmt(h16(F, 1), 12));
}
