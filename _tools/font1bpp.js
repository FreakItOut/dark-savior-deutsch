// font1bpp.js — 492 als 1bpp-12x12-Font rendern: die Glyphen = 18-B-Blöcke an den lo-Offsets!
// Bit-Stream MSB-first: Zeile y = die Bits [y*12 .. y*12+11]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B = eu.readFile('D_SAVIOR/PROGRAM.492');

function glyph(off) {
  // 18 Bytes = 144 Bits = 12 Zeilen à 12 Bits
  const rows = [];
  for (let y = 0; y < 12; y++) {
    let s = '';
    for (let x = 0; x < 12; x++) {
      const bit = y * 12 + x;
      const v = B[off + (bit >> 3)];
      s += ((v >> (7 - (bit & 7))) & 1) ? '#' : ' ';
    }
    rows.push(s);
  }
  return rows;
}
function sheet(offs, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < offs.length; g += 4) {
    const grp = offs.slice(g, g + 4);
    for (let y = 0; y < 12; y++) {
      let line = '';
      for (const off of grp) line += glyph(off)[y] + '|';
      console.log(line);
    }
    console.log('   ' + grp.map(o => '0x' + o.toString(16)).join('      '));
  }
}
// Die 514-EU-Glyph-Offsets + die FR-Offsets
const euOffs = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
const frOffs = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];
// und die 0BOOT-Kopf-Glyphen (0x23, 0x35, 0x47, 0x59)
const headOffs = [0x23, 0x35, 0x47, 0x59];

sheet(headOffs, '492: die 0BOOT-Kopf-Glyphen (0f23/0f35/0f47/0f59)');
sheet(euOffs, '492: die 514-EU-Glyphen');
sheet(frOffs, '492: die 514-FR-Glyphen');
// Die Font-Tabelle ab 0: die ersten 16 Glyphen
sheet(Array.from({ length: 16 }, (_, k) => k * 18), '492: die Glyphen 0-15 (stride 18 ab 0)');
