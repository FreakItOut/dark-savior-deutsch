// direct_cells.js — Die 514-Zeile-2-Chars als DIRECT-Zellcodes rendern (506-und-505-Banken)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506'), F6 = fr.readFile('D_SAVIOR/PROGRAM.506');
const B5 = eu.readFile('D_SAVIOR/PROGRAM.505'), F5 = fr.readFile('D_SAVIOR/PROGRAM.505');

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function tile(b, base, cell) {
  const off = base + cell * 32;
  if (off + 32 > b.length) return null;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let x = 0; x < 4; x++) { const v = b[off + y * 4 + x]; s += nib(v >> 4) + nib(v & 15); }
    rows.push(s);
  }
  return rows;
}
// Die EU-Zeile-2-Chars + die FR-Zeile-2-Chars (derselben Szene, französisch!)
const euChars = [0x90, 0x98, 0x9d, 0xa1, 0xab, 0xb1, 0xb9, 0xbf, 0xc4, 0xcb, 0xd3, 0xd9, 0xe0, 0xe7, 0xf0, 0xf8];
const frChars = [0x90, 0x96, 0x99, 0x9d, 0xa4, 0xa8, 0xaf, 0xb2, 0xb7, 0xbb, 0xc1, 0xc6, 0xca, 0xcf, 0xd6, 0xdb];

// Rendering: die 16 Tiles nebeneinander (2 Tiles pro Bildzeile = 4 Zeilen à 32 px)
function sheet(b, base, chars, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < chars.length; g += 4) {
    const grp = chars.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const c of grp) {
        const off = base + c * 32 + y * 4;
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15) + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(c => c.toString(16).padStart(4, '0')).join('        '));
  }
}
console.log('########## EU-514-Zeile-2-Chars als Direct-Zellen @506:139776:');
sheet(B6, 139776, euChars, 'EU 506@139776');
console.log('\n########## FR-514-Zeile-2-Chars als Direct-Zellen @506:139776 (FR = gleiche Bank?):');
sheet(F6, 139776, frChars, 'FR 506@139776');
console.log('\n########## EU-Zeile-2 @506:144128 (alternativ-Basis):');
sheet(B6, 144128, euChars, 'EU 506@144128');
