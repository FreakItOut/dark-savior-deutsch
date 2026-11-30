// fontbank.js — Font-Bank Renderer: 16x16 px CharCells aus 4bpp-Tiles (2x2 = 4 Tiles à 32 B)
// Modi:
//   bank     : DIE 15616 B-Bank (offset per File)
//   mode=jp  : JP-Styles: Byte->nibbles, bg=F/e (hellder Ton) — ' ' wenn nibble>=0xd
//   mode=fr/latin : bg=0 — ' ' wenn nibble==0
//   mode=all : kein bg  (min-Ruhe)
// CLI: node fontbank.js <disc> <file> <offset> [cells] [mode]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };

const argv = process.argv.slice(2);
const DISC = argv[0] || 'FR', FILE = argv[1] || 'D_SAVIOR/PROGRAM.056', OFF = parseInt(argv[2] || '237408', 10) || 237408;
const NCELLS = parseInt(argv[3] || '64', 10);
const MODE = argv[4] || 'fr';

const b = makeFsm(fs.readFileSync(path.join(ROOT, discs[DISC]))).readFile(FILE);
console.log((DISC + ' ' + FILE + ' @' + OFF + ' mode=' + MODE).padEnd(64) + ' len=' + b.length);

const PER_ROW = 8;  // 8 Zellen je Zeile (128 px)
const tid = [];     // tile-index → bytes

function nib(v) { // returns char for color
  if (MODE === 'jp') { if (v >= 0xd) return ' '; if (v === 0) return ' '; if (v <= 0x4) return '#'; if (v <= 0x8) return '+'; return '.'; }
  if (MODE === 'fr' || MODE === 'lat') { if (v === 0) return ' '; if (v <= 0x4) return '#'; if (v <= 0x8) return '+'; return '.'; }
  return '.'; // all
}

function render() {
  // char cell n = tiles 4n..4n+3
  for (let base = 0; base < NCELLS; base += PER_ROW) {
    for (let y = 0; y < 16; y++) {
      let line = '';
      for (let n = 0; n < PER_ROW && base + n < NCELLS; n++) {
        const cell = base + n;         // char index
        const ty = (y / 8 | 0) * 2;    // tile row 0/2
        const yy = y % 8;
        // left tile = 4*cell+ty, right = 4*cell+ty+1
        for (const t of [ty, ty + 1]) {
          const boff = OFF + (cell * 4 + t) * 32 + yy * 4;
          const v0 = b[boff], v1 = b[boff + 1], v2 = b[boff + 2], v3 = b[boff + 3];
          const px = [v0 >> 4, v0 & 15, v1 >> 4, v1 & 15, v2 >> 4, v2 & 15, v3 >> 4, v3 & 15];
          for (const v of px) line += nib(v);
        }
      }
      console.log(line);
    }
    console.log('==== cells ' + base + ' .. ' + base + PER_ROW + ' (' + (base * 4) + ' tiles) ====');
  }
}
render();
