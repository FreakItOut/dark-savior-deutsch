// tileart16.js — Rendert Tiles als 16x16 (128 Byte) Saturn-Standard-Char-Format, 2 Varianten:
//  A) row-major: 16 Reihen à 8 Bytes (nibbles) — VDP2/1 Standard-Char
//  B) 8x8-Quadranten: 4 Quadranten à (oben-links, unten-links, oben-rechts, unten-rechts) typische Saturn-Ordnung
// CLI: node _tools/tileart16.js <file> <startTile> [tiles] [A|B]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const file = process.argv[2] || 'D_SAVIOR/PROGRAM.033';
const startT = parseInt(process.argv[3] || '1419', 10);
const nTiles = parseInt(process.argv[4] || '6', 10);
const mode = (process.argv[5] || 'A').toUpperCase();
const buf = euFsm.readFile(file);

const sym = v => v === 0 ? '.' : (v <= 3 ? '#' : '@');

function decodeA(off) { // row-major 16x16
  const px = new Uint8Array(256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
    const b = buf[off + y * 8 + x];
    px[y * 16 + x * 2] = (b >> 4) & 0xF; px[y * 16 + x * 2 + 1] = b & 0xF;
  }
  return px;
}
function decodeB(off) { // 4 Quadranten 8x8, Reihenfolge UL,LL,UR,LR (Saturn "character size 16x16" per Byte-Ordnung)
  const px = new Uint8Array(256);
  const quad = (q, base) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      const b = buf[off + base + y * 4 + x];
      const yy = (q & 2 ? 8 : 0) + y, xx = (q & 1 ? 8 : 0) + x * 2;
      px[yy * 16 + xx] = (b >> 4) & 0xF; px[yy * 16 + xx + 1] = b & 0xF;
    }
  };
  quad(0, 0); quad(2, 32); quad(1, 64); quad(3, 96);
  return px;
}
for (let t = 0; t < nTiles; t++) {
  const off = (startT + t) * 128;
  if (off + 128 > buf.length) break;
  const px = mode === 'A' ? decodeA(off) : decodeB(off);
  console.log(`--- Tile ${startT + t} (Mode ${mode}) ---`);
  for (let y = 0; y < 16; y++) {
    let s = '';
    for (let x = 0; x < 16; x++) s += sym(px[y * 16 + x]);
    console.log(s);
  }
  console.log('');
}
