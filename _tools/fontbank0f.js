// fontbank0f.js — Die 514-Glyph-Liste (0f, lo) in 504 rendern: page 0f = Tile 0xF00+lo
// Kandidaten-Banken: 504 (47329 B = passt für Page 0f!), 506@139776, 505
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B4 = eu.readFile('D_SAVIOR/PROGRAM.504');
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');
const B5 = eu.readFile('D_SAVIOR/PROGRAM.505');

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function tile(b, tileIdx) {
  const off = tileIdx * 32;
  if (off + 32 > b.length) return null;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let x = 0; x < 4; x++) { const v = b[off + y * 4 + x]; s += nib(v >> 4) + nib(v & 15); }
    rows.push(s);
  }
  return rows;
}
// Die 514-EU-Glyph-Liste (page 0f, lo): 0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed
const los = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
const FRlos = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];

for (const [tag, b] of [['504', B4], ['506', B6], ['505', B5]]) {
  console.log('\n########## Bank ' + tag + ' — 514-EU-Glyphen (0f, lo) als 8x8-Tiles:');
  for (let g = 0; g < los.length; g += 4) {
    const grp = los.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) {
        const rows = tile(b, 0xf00 + lo);
        line += (rows ? rows[y] : '????????') + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(lo => '0f' + lo.toString(16)).join('      '));
  }
  // und die FR-Liste
  console.log('  --- FR-Liste:');
  for (let g = 0; g < FRlos.length; g += 4) {
    const grp = FRlos.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const lo of grp) {
        const rows = tile(b, 0xf00 + lo);
        line += (rows ? rows[y] : '????????') + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(lo => '0f' + lo.toString(16)).join('      '));
  }
}
