// tiles_bmp.js – Dekodiert geänderte Sprites-/Schrift-Tiles als VDP1-4bpp-Bitmaps und schreibt BMP-Previews.
// Vorlage: Saturn VDP1 4bpp-Tiles, spaltenorientiertes Layout: 8x8-Tiles = 32 Bytes,
// Byte = (Spalte*4 + rowpair), Nibble order: high nibble = upper row pair, low nibble = lower row pair.
// Ausgabe: _work/tileview/BMP/<file>_<block>.bmp (EU links, FR rechts, 16 Graustufenpaletten)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euArr = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frArr = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euArr), frFsm = makeFsm(frArray = frArr);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const OUT = path.join(ROOT, '_work', 'tileview', 'BMP');
fs.mkdirSync(OUT, { recursive: true });

// VDP1 4bpp Tile Decoder: spaltenorientiert, 8x8 = 32 bytes.
function decodeTile(buf, off) {
  const out = new Uint8Array(64);
  for (let col = 0; col < 8; col++) {
    for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      const upper = (b >> 4) & 0xF;
      const lower = b & 0xF;
      out[col * 8 + rp * 2] = upper;
      out[col * 8 + rp * 2 + 1] = lower;
    }
  }
  return out; // 64 = 8x8, index = col*8+row
}

// Grau-Palette: Bit-Index -> Grauwert via Baseline-16 Werte
const PAL16 = [];
for (let i = 0; i < 16; i++) PAL16.push([i * 16, i * 16, i * 16]);

function bmpWriteGray(rgbaBytes, w, h, file, palette) {
  // Bytes = Intensität (0..15) per Pixel; Padding at row boundary
  const rowSizeRaw = w;
  const rowSize = Math.ceil(rowSizeRaw / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + palette.length * 4 + dataSize);
  buf.write('BM', 0);
  buf.writeUInt32LE(54 + palette.length * 4 + dataSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(palette.length * 4 + 54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18); buf.writeInt32LE(-h, 22);
  buf.writeUInt16LE(1, 26); buf.writeUInt16LE(8, 28);
  buf.writeUInt32LE(0, 30); buf.writeUInt32LE(dataSize, 34);
  buf.writeInt32LE(3780, 38); buf.writeInt32LE(3780, 42);
  buf.writeUInt32LE(palette.length, 46); buf.writeUInt32LE(16, 50);
  for (let i = 0; i < palette.length; i++) {
    const [r, g, bl] = palette[i];
    buf.writeUInt8(bl, 54 + i * 4 + 0);
    buf.writeUInt8(g, 54 + i * 4 + 1);
    buf.writeUInt8(r, 54 + i * 4 + 2);
    buf.writeUInt8(0, 54 + i * 4 + 3);
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = rgbaBytes[y * w + x] & 0xF;
      buf.writeUInt8(idx, 54 + palette.length * 4 + y * rowSize + x);
    }
  }
  fs.writeFileSync(file, buf);
}

// Kombinierte Ansicht: unabhängige Pallete durch Analyse (top 16 Werte avant durch 'avg' heu)
function topPalette(bytes) {
  const counts = new Uint8Array(16);
  for (const b of bytes) counts[b & 0xF]++;
  return counts;
}

// Level 1: GANZE Datei als Tiles darstellen (alle 32B = eine Tile)
function tilesToBMP(fileBuffer, labelHint, outPrefix) {
  const n = Math.floor(fileBuffer.length / 32);
  const tilesPerRow = 8; // 8x8 tiles → 64 px per row
  const width = 8 * tilesPerRow;
  const height = Math.ceil(n / tilesPerRow) * 8;
  const px = Buffer.alloc(width * height, 0);
  for (let t = 0; t < n; t++) {
    const tile = decodeTile(fileBuffer, t * 32);
    const tx = (t % tilesPerRow) * 8;
    const ty = Math.floor(t / tilesPerRow) * 8;
    for (let col = 0; col < 8; col++) for (let row = 0; row < 8; row++) {
      px[(ty + row) * width + (tx + col)] = tile[row * 8 + col];
    }
  }
  const file = path.join(OUT, outPrefix + '.bmp');
  bmpWriteGray(px, width, height, file, PAL16);
  return { file, width, height, tiles: n };
}

function listToTiles(arr) { return arr; }

// Kommandos: node _tools/tiles_bmp.js <PROGRAM-Datei>
const label = process.argv[2] || 'D_SAVIOR/PROGRAM.056';
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const euFile = euFsm.readFile(isoPath);
const frFile = frFsm.readFile(isoPath);
// Alle 8x8-Tiles: FR und EU getrennt (damit man die fr-Diffs sieht)
const a = tilesToBMP(euFile, label, 'EU_' + isoPath.replace(/[\\/]/g, '_'));
const b = tilesToBMP(frFile, label, 'FR_' + isoPath.replace(/[\\/]/g, '_'));
console.log(isoPath, '→', a.file, a.tiles, 'tiles:', a.width + 'x' + a.height, '&', b.file, b.tiles, 'tiles:', b.width + 'x' + b.height);
// Diff-Maske: geänderte Bytes als schwarze/weiße Punkte
const mask = Buffer.alloc(euFile.length);
for (let i = 0; i < mask.length; i++) mask[i] = (euFile[i] !== frFile[i]) ? 15 : 0;
tilesToBMP(mask, label, 'DIFF_' + isoPath.replace(/[\\/]/g, '_'));
