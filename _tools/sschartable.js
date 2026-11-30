// sschartable.js — Die Char-Tabelle @0x40 + die Glyph-Tiles @0xC6D8: DAS CHARSET!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

// 1) Die Char-Tabelle: Paare u16 BE von 0x40 bis 0x3D2
const pairs = [];
for (let o = 0x40; o + 4 <= 0x3D2; o += 4) {
  const a = E.readUInt16BE(o), b = E.readUInt16BE(o + 2);
  pairs.push([a, b]);
}
console.log('Die Paare: ' + pairs.length);
console.log(pairs.slice(0, 40).map(([a, b]) => a.toString(16) + ':' + b.toString(16)).join(' '));

// 2) Die Glyph-Tiles @0xC6D8: 4bpp 8x8
const TILES = 0xC6D8;
function renderGlyph(gid) {
  const base = TILES + gid * 32;
  if (base + 32 > E.length) return null;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let x = 0; x < 8; x++) {
      const b = E[base + y * 4 + (x >> 1)];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      line += n === 0 ? '.' : n === 0xF ? ' ' : '#';
    }
    rows.push(line);
  }
  return rows;
}
console.log('\n=== Die Glyph-Tiles 0x14/0x17/0x18/0x19/0x1C/0x1D/0x30/0x3A (8x8) ===');
for (const gid of [0x14, 0x17, 0x18, 0x19, 0x1C, 0x1D, 0x30, 0x3A, 0x3B, 0x3E, 0x41, 0x44]) {
  const g = renderGlyph(gid);
  console.log('--- Glyph 0x' + gid.toString(16) + (g ? '' : ' (out of range)'));
  if (g) for (const r of g) console.log(r);
}
