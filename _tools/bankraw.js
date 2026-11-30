// bankraw.js — Font-Bank als Rohraster (16 Tiles pro Bildzeile, 8 Pixzeilen pro Tile-Zeile)
// Zeigt ob die Tiles mit Zeichen→Zellstrukturen gepackt sind oder als Fortlaufende Bitmap
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };

const argv = process.argv.slice(2);
const DISC = argv[0] || 'FR', FILE = argv[1] || 'D_SAVIOR/PROGRAM.056', OFF = parseInt(argv[2] || '237408', 10);
const LEN = parseInt(argv[3] || '15616', 10);
const MODE = argv[4] || 'fr';

const b = makeFsm(fs.readFileSync(path.join(ROOT, discs[DISC]))).readFile(FILE);

function nib(v) {
  if (MODE === 'jp') { if (v >= 0xd) return ' '; if (v === 0) return ' '; if (v <= 4) return '#'; if (v <= 8) return '+'; return '.'; }
  if (v === 0) return ' ';
  if (v <= 4) return '#';
  if (v <= 8) return '+';
  return '.';
}
const TPERT = 16; // tiles per row
for (let strip = 0; strip * TPERT * 32 < LEN; strip++) {
  console.log('-- strip ' + strip + ' (Tiles ' + (strip * TPERT) + '..' + (strip * TPERT + TPERT - 1) + ')');
  for (let y = 0; y < 8; y++) {
    let l = '';
    for (let t = 0; t < TPERT; t++) {
      const off = OFF + (strip * TPERT + t) * 32 + y * 4;
      const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
      l += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15);
    }
    console.log(l);
  }
}
