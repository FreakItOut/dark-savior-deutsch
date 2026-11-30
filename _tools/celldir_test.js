// celldir_test.js — rendere Kandidaten-Tiles für die Font-Zell-Adressen der 0BOOT-Directory
// Zellfamilie (bewiesen in FR@408830): page<<8 | lo, lo-stride +0x12
// Hypothesen: 8x8 4bpp = 32 B/Tile; 8x8 als 16 B (2bpp?); 16x16 = 64 B.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const cells = [0x0f23, 0x0f35, 0x0f47, 0x0f59];
const files = ['D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.506'];
const strides = [16, 32, 64];

const B = files.map(f => eu.readFile(f));
// Wie weit springt man bei cell*stride aus dem File raus?
for (let fi = 0; fi < files.length; fi++) {
  for (const st of strides) {
    const fits = cells.every(c => (c * st + 32) <= B[fi].length);
    if (!fits) continue;
    console.log(`\n=== ${files[fi]} stride=${st} 4 aus ${B[fi].length} B ===`);
    // rendere jede 8x8 Kachel als 4bpp-Art (16px-Breite wenn 32B, 8px wenn 16B)
    const artWidth = st === 16 ? 8 : st === 32 ? 16 : 32;
    const rowsPerTile = (st * 2) / artWidth; // 4bpp: bytesPerRow = artWidth/2
    for (const cell of cells) {
      const off = cell * st;
      console.log(`-- cell 0x${cell.toString(16)} @${off} (${rowsPerTile} rows x ${artWidth}px)`);
      for (let y = 0; y < rowsPerTile; y++) {
        let r = '';
        for (let x = 0; x < artWidth / 2; x++) {
          const v = B[fi][off + y * (artWidth / 2) + x];
          r += (v >> 4).toString(16) + (v & 15).toString(16);
        }
        console.log('   ' + r);
      }
    }
  }
}
