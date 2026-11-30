// findfont504.js — Die 514-Chars als Direct-Zellen in 504@960 (und Umgebungs-Offsets) rendern
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B4 = eu.readFile('D_SAVIOR/PROGRAM.504');
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');

function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function sheet(b, base, chars, tag) {
  console.log('== ' + tag);
  for (let g = 0; g < chars.length; g += 4) {
    const grp = chars.slice(g, g + 4);
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (const c of grp) {
        const off = base + c * 32 + y * 4;
        if (off + 4 > b.length) { line += '????????|'; continue; }
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15) + '|';
      }
      console.log(line);
    }
    console.log('   ' + grp.map(c => c.toString(16).padStart(4, '0')).join('        '));
  }
}
const euChars = [0x90, 0x98, 0x9d, 0xa1, 0xab, 0xb1, 0xb9, 0xbf, 0xc4, 0xcb, 0xd3, 0xd9, 0xe0, 0xe7, 0xf0, 0xf8];

// 504@960 direkt
sheet(B4, 960, euChars, 'EU 504@960');
// Und: der 504-Region mit allen ±Offsets testen, ob cell 0x90 ('N') irgendwo einen Buchstaben zeigt:
// Wir rendern stattdessen: 506 mit Zelle (char) und diversen Bases, und 505-Banken.
console.log('\n##### Die Suche nach der N-Zelle: die Kandidaten-Bases für cell 0x90:');
for (const [tag, b, base] of [['506@139776', B6, 139776], ['506@144128', B6, 144128], ['506@74240', B6, 74240], ['505@54656', eu.readFile('D_SAVIOR/PROGRAM.505'), 54656], ['505@46848', eu.readFile('D_SAVIOR/PROGRAM.505'), 46848]]) {
  const rows = tile(b, base, 0x90);
  console.log('-- ' + tag + ' cell 0x90 @' + (base + 0x90 * 32) + ':');
  if (rows) { for (const r of rows) console.log('   ' + r); } else console.log('   (out of range)');
}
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
