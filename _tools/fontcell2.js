// fontcell2.js — Font-Bank als 256-B Strategie-Cells (32x16 px = 8 Tiles à 8x8) rendern
// Zeile: 8 Cells = 256 px pro Zeile, Glyphen aus 2 Tile-Zeilen a 4 Tiles (=4B à 2Nibbles)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };
const argv = process.argv.slice(2);
const DISC = argv[0] || 'FR', FILE = argv[1] || 'D_SAVIOR/PROGRAM.056', OFF = parseInt(argv[2] || '237408', 10);
const NCELLS = parseInt(argv[3] || '61', 10);
const b = makeFsm(fs.readFileSync(path.join(ROOT, discs[DISC]))).readFile(FILE);
// Farbe: 0/1 = '#';  2-8 = '+'; 9-c = '.';  d-f = ' '
function nib(v) { if (v <= 1) return '#'; if (v <= 8) return '+'; if (v <= 0xc) return '.'; return ' '; }
console.log(DISC + ' ' + FILE + ' @' + OFF + ' cells=' + NCELLS + ' (stride 256 B, 32x16 px)');
for (let base = 0; base < NCELLS; base += 8) {
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (let n = 0; n < 8 && base + n < NCELLS; n++) {
      const cell = base + n;
      // cell = 8 tiles: rows 0-3 = tile0 (top 8px), rows 4-7 = tile4 (bottom 8px)?
      // tile.order: [tl tr bl br]=[0 1 4 5]? test 1: row-major tiles 0..3 top, 4..7 bottom
      const tile = (y < 8) ? 0 : 4;   // top half tiles 0-3, bottom half tiles 4-7?
      // je Zeile: 4 tiles nebeneinander a 4 B
      for (let t = 0; t < 4; t++) {
        const off = OFF + cell * 256 + (tile + t) * 32 + (y % 8) * 4;
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15);
      }
    }
    console.log(line);
  }
  console.log('=== cells ' + base + '..' + (base + 8) + ' ===');
}
