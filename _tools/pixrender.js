// pixrender.js — Die 024-Zone als 4bpp-Bitmap rendern (die Breiten-Tests: 40/60/80/160 px)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const J = jp.readFile('D_SAVIOR/PROGRAM.024'), F = fr.readFile('D_SAVIOR/PROGRAM.024'), E = eu.readFile('D_SAVIOR/PROGRAM.024');

function nib(v) { return v === 0 ? ' ' : v <= 3 ? '.' : v <= 7 ? '+' : v <= 0xb ? '#' : '@'; }
function render(b, st, widthPx, rows, tag) {
  const widthBytes = widthPx / 2;
  console.log('== ' + tag + ' (' + widthPx + ' px breit)');
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let x = 0; x < widthBytes; x++) {
      const off = st + r * widthBytes + x;
      if (off >= b.length) break;
      const v = b[off];
      line += nib(v >> 4) + nib(v & 15);
    }
    console.log(line);
  }
}
// JP: die Zone @141100..142050 (950 B) — die Breiten: 40, 80, 160 px
render(J, 141100, 40, 24, 'JP.024 @141100');
render(J, 141100, 80, 12, 'JP.024 @141100');
render(J, 141100, 160, 6, 'JP.024 @141100');
