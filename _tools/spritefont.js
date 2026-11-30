// spritefont.js — 16x16-Sprite-Glyph-Renderer (4 Tiles à 8x8, Order tl-tr-bl-br)
// Rendert N Sprites ab offset; 8 Sprites (=128 px) pro Bildzeile
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };
const argv = process.argv.slice(2);
const DISC = argv[0] || 'EU', FILE = argv[1] || 'D_SAVIOR/PROGRAM.504', OFF = parseInt(argv[2] || '960', 10);
const NSPR = parseInt(argv[3] || '64', 10);
const b = makeFsm(fs.readFileSync(path.join(ROOT, discs[DISC]))).readFile(FILE);
function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
for (let base = 0; base < NSPR; base += 8) {
  for (let y = 0; y < 16; y++) {
    let line = '';
    for (let n = 0; n < 8 && base + n < NSPR; n++) {
      const spr = base + n;
      const tTop = spr * 4, tBot = spr * 4 + 2;
      // top-half rows 0-7 = tiles tTop,tTop+1; bottom = tBot,tBot+1
      const ty = (y < 8) ? tTop : tBot;
      const yy = y % 8;
      for (const t of [ty, ty + 1]) {
        const off = OFF + t * 32 + yy * 4;
        const v0 = b[off], v1 = b[off + 1], v2 = b[off + 2], v3 = b[off + 3];
        line += nib(v0 >> 4) + nib(v0 & 15) + nib(v1 >> 4) + nib(v1 & 15) + nib(v2 >> 4) + nib(v2 & 15) + nib(v3 >> 4) + nib(v3 & 15);
      }
    }
    console.log(line);
  }
  console.log('=== sprites ' + base + '..' + (base + 8) + ' (bytes ' + (OFF + base * 128) + ') ===');
}
