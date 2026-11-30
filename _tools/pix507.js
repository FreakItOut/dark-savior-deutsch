// pix507.js — Die 507-Zone als 4bpp-Bitmap rendern (die Breiten-Tests) — der Text-Test!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

function nib(v) { return v === 0 ? ' ' : v <= 3 ? '.' : v <= 7 ? '+' : v <= 0xb ? '#' : '@'; }
function render(b, st, widthPx, rows, tag) {
  const widthBytes = widthPx / 2;
  console.log('== ' + tag + ' (' + widthPx + ' px breit, ' + rows + ' Zeilen ab @' + st + ')');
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
  console.log('');
}
// Die Zone @8134+ — die Breiten-Tests (die Dialog-Box = ~320 px breit in-game!)
render(E, 8134, 320, 12, 'EU.507 @8134');
render(E, 8134, 256, 15, 'EU.507 @8134');
render(E, 8134, 512, 8, 'EU.507 @8134');
