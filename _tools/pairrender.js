// pairrender.js — Die Glyphen = 2-Tile-Paare (lo, lo+1): die 16-px-Buchstaben!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');
const F6 = fr.readFile('D_SAVIOR/PROGRAM.506');

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function pair(b, lo) {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (const dt of [0, 1]) {
      const off = (lo + dt) * 32 + y * 4;
      const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
      s += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15);
    }
    rows.push(s);
  }
  return rows;
}
function sheet(b, los, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < los.length; g += 3) {
    const grp = los.slice(g, g + 3);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) line += pair(b, lo)[y] + '|';
      console.log(line);
    }
    console.log('   ' + grp.map(lo => '(0f,' + lo.toString(16) + ')').join('   '));
  }
}
const euLos = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
const frLos = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];
const headLos = [0x23, 0x35, 0x47, 0x59];

sheet(B6, headLos, 'EU.506 — die 0BOOT-Kopf-Paare (SEGA??)');
sheet(B6, euLos, 'EU.506 — die 514-EU-Paare (die Traum-Zeile!)');
sheet(F6, frLos, 'FR.506 — die 514-FR-Paare');
sheet(F6, headLos, 'FR.506 — die 0BOOT-Kopf-Paare');
