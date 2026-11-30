// fontcell.js — @134016-Familie als 16x16 CharCells (4 Tiles à 8x8, stride 32 B) rendern
// EU/JP/FR 011 + 056: Probefenster 64 Cells
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };
const argv = process.argv.slice(2);
const DISC = argv[0] || 'JP', FILE = argv[1] || 'D_SAVIOR/PROGRAM.011', OFF = parseInt(argv[2] || '134016', 10);
const NCELLS = parseInt(argv[3] || '64', 10);
const b = makeFsm(fs.readFileSync(path.join(ROOT, discs[DISC]))).readFile(FILE);
function nib(v) { if (v === 0) return ' '; if (v <= 4) return '#'; if (v <= 8) return '+'; if (v >= 0xd) return ' '; return '.'; }
function render() {
  for (let base = 0; base < NCELLS; base += 8) {
    for (let y = 0; y < 16; y++) {
      let line = '';
      for (let n = 0; n < 8 && base + n < NCELLS; n++) {
        const cell = base + n;
        const verbling = OFF + cell * 32;   // 32 bytes = 8 rows x 4B = 1 Tile!
        // 1 cell = 16x16 px = 4 Tiles, tile order guess [tl tr bl br] — cell bytes = 32 = 8 rows x 4 B!
        // Aha — 32 B per tile, 4 tiles per cell = 128 B per cell?
        // Oder cell = 32 B = 8x8 tile. We try stride-32 (16 cells per 512 B record?), see structure:
        for (let x = 0; x < 4; x++) {
          const v = b[verbling + (y / 2 | 0) * 4 + x];
          line += y % 2 === 0 ? (nib(v >> 4) + nib(v & 15) + nib(b[verbling + (y / 2 | 0) * 4 + x + 4] >> 4 || 0) + nib(0)) : '';
        }
      }
      console.log(line.slice(0, 128));
    }
    console.log('=== base ' + base + ' ===');
  }
}
render();
