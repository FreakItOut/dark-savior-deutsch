// tiles_variants.js - Erzeugt BMP-Previews in ALLEN 4 bit-Tile-Layout-Varianten
// Damit kann man die korrekte Dekodierung visuell identifizieren.
// Output: _work/tileview/variants/<PROGRAM>_v{colHi,colLo,rowHi,rowLo}.bmp
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const OUT = path.join(ROOT, '_work', 'tileview', 'variants');
fs.mkdirSync(OUT, { recursive: true });

const PAL16 = [];
for (let i = 0; i < 16; i++) PAL16.push([i * 16, i * 16, i * 16]);

// Varianten des 4bpp-Tile-Decoders
function decodeTile(buf, off, variant) {
  const out = new Uint8Array(64);
  if (variant === 'colHi' || variant === 'colLo') { // spaltenorientiert (Saturn VDP1 screenshot layout)?
    for (let col = 0; col < 8; col++) {
      for (let rp = 0; rp < 4; rp++) {
        const b = buf[off + col * 4 + rp];
        const hi = (b >> 4) & 0xF, lo = b & 0xF;
        let upper, lower;
        if (variant === 'colHi') { upper = hi; lower = lo; } else { upper = lo; lower = hi; }
        out[col * 8 + rp * 2] = upper;
        out[col * 8 + rp * 2 + 1] = lower;
      }
    }
  } else { // rowHi / rowLo (zeilenorientiert)
    for (let y = 0; y < 8; y++) {
      for (let xp = 0; xp < 4; xp++) {
        const b = buf[off + y * 4 + xp];
        const hi = (b >> 4) & 0xF, lo = b & 0xF;
        let left, right;
        if (variant === 'rowHi') { left = hi; right = lo; } else { left = lo; right = hi; }
        out[y * 8 + xp * 2] = left;
        out[y * 8 + xp * 2 + 1] = right;
      }
    }
  }
  return out;
}

function render(buf, variant, tilesNeeded, startOffset, tilesPerRow = 32) {
  const rows = Math.ceil(tilesNeeded / tilesPerRow);
  const w = tilesPerRow * 8, h = rows * 8;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < tilesNeeded; t++) {
    const off = startOffset + t * 32;
    if (off + 32 > buf.length) break;
    const tile = decodeTile(buf, off, variant);
    const tx = (t % tilesPerRow) * 8, ty = Math.floor(t / tilesPerRow) * 8;
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      px[(ty + row) * w + (tx + col)] = tile[row * 8 + col];
    }
  }
  return { px, w, h };
}

function bmpGray(px, w, h, file) {
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + 64 + dataSize);
  buf.write('BM', 0);
  buf.writeUInt32LE(54 + 64 + dataSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(64 + 54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18); buf.writeInt32LE(-h, 22);
  buf.writeUInt16LE(1, 26); buf.writeUInt16LE(8, 28);
  buf.writeUInt32LE(0, 30); buf.writeUInt32LE(dataSize, 34);
  buf.writeInt32LE(3780, 38); buf.writeInt32LE(3780, 42);
  buf.writeUInt32LE(16, 46); buf.writeUInt32LE(2, 50);
  for (let i = 0; i < 16; i++) {
    const v = i * 16;
    buf.writeUInt8(v, 54 + i * 4 + 0); buf.writeUInt8(v, 54 + i * 4 + 1); buf.writeUInt8(v, 54 + i * 4 + 2); buf.writeUInt8(0, 54 + i * 4 + 3);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    buf.writeUInt8(px[y * w + x] & 0xF, 54 + 64 + y * rowSize + x);
  }
  fs.writeFileSync(file, buf);
}

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.056';
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const buf = euFsm.readFile(isoPath);
const strip = buf.slice(0, 160 * 32); // die ersten 160 Tiles variiert,这也是 wir vergleichen
const tag = label.replace(/[\\/]/g, '_').replace(/\.BIN$/, '');
for (const v of ['colHi', 'colLo', 'rowHi', 'rowLo']) {
  const { px, w, h } = render(strip, v, 40, 0); // 40 Tiles
  const f = path.join(OUT, tag + '_' + v + '.bmp');
  bmpGray(px, w, h, f);
  console.log(v, '→', f, w + 'x' + h);
}
console.log('Offene Varianten im Emulator der Wahl vergleichen. Wenn Text erkennbar, sag mir welche.');
