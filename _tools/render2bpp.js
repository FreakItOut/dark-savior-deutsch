// render2bpp.js — 495 @107000+ als 2bpp-8x8-Tiles rendern (stride 16 B) UND stride 32 (8x16?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B = eu.readFile('D_SAVIOR/PROGRAM.495');
const OFF = 107008, LEN = 512;

// 2bpp 8x8 tile: 16 B (2 bytes/row, 4 px/byte MSB first)
function nib2(v, k) { return (v >> (6 - 2 * k)) & 3; }
function ch2(v) { return v === 0 ? ' ' : v === 1 ? '.' : v === 2 ? '+' : '#'; }

console.log('== 2bpp stride-16 (8x8 Tiles à 16 B):');
for (let base = 0; base < LEN; base += 16 * 8) {
  for (let y = 0; y < 8; y++) {
    let line = '';
    for (let t = 0; t < 8; t++) {
      const off = OFF + base + t * 16 + y * 2;
      for (let k = 0; k < 2; k++) {
        const v = B[off + k];
        for (let p = 0; p < 4; p++) line += ch2(nib2(v, p));
      }
    }
    console.log(line);
  }
  console.log('---- (bytes ' + (OFF + base) + '..' + (OFF + base + 128) + ')');
}
