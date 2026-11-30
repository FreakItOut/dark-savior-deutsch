// ssrosetta2.js — EU vs FR @8134 (die Dialogzone): die Kodierung aus dem Sprachpaar
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');
console.log('EU: ' + E.length + ', FR: ' + F.length);
for (let o = 8134; o < 8134 + 0x180; o += 16) {
  let h1 = '', h2 = '';
  for (let k = o; k < o + 16; k++) { h1 += E[k].toString(16).padStart(2, '0') + ' '; h2 += F[k].toString(16).padStart(2, '0') + ' '; }
  console.log('0x' + o.toString(16) + ' EU: ' + h1);
  console.log('          FR: ' + h2);
}
// Die Byte-Histogramme beider Zonen
const hE = {}, hF = {};
for (let k = 8134; k < 50902; k++) { hE[E[k]] = (hE[E[k]] || 0) + 1; hF[F[k]] = (hF[F[k]] || 0) + 1; }
console.log('\nEU-Histogramm: ' + Object.entries(hE).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ':' + v).join(' '));
console.log('FR-Histogramm: ' + Object.entries(hF).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ':' + v).join(' '));
