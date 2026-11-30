// font2bpp.js — Die (0f,lo)-Glyphen als 2bpp-Tiles (16 B/Tile) in den Kandidaten-Dateien
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

function ch2(v) { return v === 0 ? ' ' : v === 1 ? '.' : v === 2 ? '+' : '#'; }
function tile2(b, idx) {
  const off = idx * 16;
  if (off + 16 > b.length) return null;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let k = 0; k < 2; k++) {
      const v = b[off + y * 2 + k];
      for (let p = 0; p < 4; p++) s += ch2((v >> (6 - 2 * p)) & 3);
    }
    rows.push(s);
  }
  return rows;
}
function sheet(b, los, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < los.length; g += 5) {
    const grp = los.slice(g, g + 5);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) {
        const r = tile2(b, 0xf00 + lo);
        line += (r ? r[y] : '????????') + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(lo => '0f' + lo.toString(16)).join('     '));
  }
}
const frLos = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];
const euLos = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
const headLos = [0x23, 0x35, 0x47, 0x59];

// Die Kandidaten: die FR.056 + die EU.056 + FR.011 + die EU.011 (2bpp!)
for (const [tag, b] of [['FR.056', fr.readFile('D_SAVIOR/PROGRAM.056')], ['EU.056', eu.readFile('D_SAVIOR/PROGRAM.056')], ['FR.011', fr.readFile('D_SAVIOR/PROGRAM.011')], ['EU.011', eu.readFile('D_SAVIOR/PROGRAM.011')]]) {
  console.log('########## ' + tag + ' (2bpp)');
  sheet(b, headLos, tag + ' — die 0BOOT-Kopf-Glyphen');
  sheet(b, tag.startsWith('FR') ? frLos : euLos, tag + ' — die 514-Glyphen');
}
