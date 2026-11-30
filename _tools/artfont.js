// artfont.js — FR.056 Font-Bank als ASCII-Art rendern (8x8 Tiles à 32 B, 4bpp)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.056');

const ST0 = 237408, LEN = 15616;
const chars = '0123456789ABCDEF';
// findink: erste 0x80? bestimmen den Tile-Grid-Modus: 32B/Tile = 8x8 4bpp
// Zeile = n Tiles daneben. 16 Tiles = 128 px Titelzeile
const TILES_PER_ROW = 16;
function renderRange(st, count, tag) {
  console.log('== ' + tag);
  const tiles = count;
  for (let base = 0; base < tiles; base += TILES_PER_ROW) {
    for (let y = 0; y < 8; y++) {
      let line = '';
      for (let t = 0; t < TILES_PER_ROW && base + t < tiles; t++) {
        const off = st + (base + t) * 32 + (y / 2 | 0) * 4;
        if (y % 2 === 1) continue;
        // bis zu 2 Rasterzeilen pro Zeile ausdrucken? Damit lesbarer: nur jede Zeile
      }
      let l = '';
      for (let t = 0; t < TILES_PER_ROW && base + t < tiles; t++) {
        const off = st + (base + t) * 32 + y * 4;
        for (let x = 0; x < 4; x++) {
          const v = F[off + x];
          l += chars[(v >> 4) & 15] + chars[v & 15];
        }
      }
      console.log(l);
    }
    console.log('---');
  }
}
// Zuerst: skalieren die CRUDY HelloWorld-Erkennung über eine kleine Subregion
renderRange(ST0, 96, 'FR 056 @237408, 96 Tiles (Region A)');
