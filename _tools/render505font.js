// render505font.js — 505-Font-Segmente als 16x16-Zellen mit Order1 (tl,bl,tr,br) rendern
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const b = eu.readFile('D_SAVIOR/PROGRAM.505');

const SEG = parseInt(process.argv[2] || '54656', 10);
const N = parseInt(process.argv[3] || '24', 10);
function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
console.log('== 505 @' + SEG + ' order1 (tl,bl,tr,br), ' + N + ' Zellen, 8 pro Zeile:');
for (let base = 0; base < N; base += 8) {
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (let n = 0; n < 8 && base + n < N; n++) {
      const cell = base + n;
      // order1: y<8 → tiles (0,1)=(tl,bl)?? nein: order1 = [tl, bl, tr, br]:
      // tl = tile0, bl = tile1, tr = tile2, br = tile3
      // row y<8: tl(0) links, tr(2) rechts; y>=8: bl(1) links, br(3) rechts
      let t0, t1;
      if (y < 8) { t0 = 0; t1 = 2; } else { t0 = 1; t1 = 3; }
      const yy = y % 8;
      for (const dt of [t0, t1]) {
        const o = SEG + cell * 128 + dt * 32 + yy * 4;
        const v0 = b[o], v1 = b[o + 1], v2 = b[o + 2], v3 = b[o + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15);
      }
    }
    console.log(line);
  }
  console.log('=== Zellen ' + base + '..' + (base + 8) + ' (bytes ' + (SEG + base * 128) + ') ===');
}
