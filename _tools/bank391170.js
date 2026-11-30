// bank391170.js — Die (0f,lo)-Glyphen als Tiles in den 391170-Dateien rendern
// tile-index = 0x0f00 + lo (die page 0f = die Tiles 0xF00-0xFFF)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function sheet(b, tileBase, los, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < los.length; g += 4) {
    const grp = los.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) {
        const idx = tileBase + lo;
        const off = idx * 32 + y * 4;
        if (off + 4 > b.length) { line += '????????|'; continue; }
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15) + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(lo => '0f' + lo.toString(16)).join('      '));
  }
}
// FR.056: die FR-514-Glyphen (0x0f9e, 0x0fb0, 0x0fc2, 0x0fd4, 0x0fe6, 0x0ff8)
const F56 = fr.readFile('D_SAVIOR/PROGRAM.056');
sheet(F56, 0x0f00, [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8], 'FR.056 — die FR-514-Glyphen (page 0f)');
// FR.056: die 0BOOT-Kopf-Glyphen (0x23, 0x35, 0x47, 0x59) = das 4-Buchstaben-Wort!
sheet(F56, 0x0f00, [0x23, 0x35, 0x47, 0x59], 'FR.056 — die 0BOOT-Kopf-Glyphen (0f23/0f35/0f47/0f59)');
// EU.011: die EU-514-Glyphen (0x0f81...) — die EU = evtl. komprimiert, aber Test!
const E11 = eu.readFile('D_SAVIOR/PROGRAM.011');
sheet(E11, 0x0f00, [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed], 'EU.011 — die EU-514-Glyphen (page 0f)');
