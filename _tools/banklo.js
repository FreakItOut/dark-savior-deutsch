// banklo.js — Die (0f,lo)-Glyphen = die Tiles an Offset lo*32 (page 0f = bank 0) in den Kandidaten-Dateien
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function sheet(b, los, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < los.length; g += 4) {
    const grp = los.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) {
        const off = lo * 32 + y * 4;
        if (off + 4 > b.length) { line += '????????|'; continue; }
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15) + '|';
      }
      console.log(line);
    }
    console.log('   tile ' + grp.map(lo => '0x' + lo.toString(16)).join('     '));
  }
}
const euLos = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
const frLos = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];
const headLos = [0x23, 0x35, 0x47, 0x59];

for (const [tag, b] of [['EU.506', eu.readFile('D_SAVIOR/PROGRAM.506')], ['EU.505', eu.readFile('D_SAVIOR/PROGRAM.505')], ['EU.504', eu.readFile('D_SAVIOR/PROGRAM.504')]]) {
  console.log('########## ' + tag);
  sheet(b, headLos, tag + ' — die 0BOOT-Kopf-Glyphen');
  sheet(b, euLos, tag + ' — die 514-EU-Glyphen');
}
// FR.056: die FR-Glyphen
console.log('########## FR.056');
const F56 = fr.readFile('D_SAVIOR/PROGRAM.056');
sheet(F56, frLos, 'FR.056 — die 514-FR-Glyphen');
sheet(F56, headLos, 'FR.056 — die 0BOOT-Kopf-Glyphen');
