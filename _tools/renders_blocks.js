// renders_blocks.js - Rendert groÃŸe FR-Ã„nderungsblÃ¶cke in der PERIODEN-KORREKTEN Speicherung.
// Argumente: <PROGRAM>  2: welches Tile-Byte-Layout benÃ¶tigt wird (period 4 row-major mÃ¶glich)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const isoDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extByName = Object.fromEntries(isoDe.map(f => [f.file, f.extent]));
const OUT = path.join(ROOT, '_work', 'tileview', 'blocks');
fs.mkdirSync(OUT, { recursive: true });

// Dekodierung: row-major 8x8 4bpp (Saturn VDP1 Texturformat). 4 bytes per pixel-row (8 pixels)
function decodeTile(buf, off) {
  const px = new Uint8Array(64);
  for (let y = 0; y < 8; y++) {
    for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF;
      px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  }
  return px;
}
// Variante 2: spaltenorientiert (Saturn 'column-major')
function decodeTileCol(buf, off) {
  const px = new Uint8Array(64);
  for (let col = 0; col < 8; col++) {
    for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF;
      px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  }
  return px;
}
// Variante 3: period 6 -字节-Row 8像素: 6 bytes per row, possible plosive pack
function decodeTile6(buf, off) {
  const px = new Uint8Array(64);
  for (let y = 0; y < 8; y++) {
    for (let bIdx = 0; bIdx < 6; bIdx++) {
      const b = buf[off + y * 6 + bIdx];
      px[y * 8 + bIdx * 2] = (b >> 4) & 0xF;
      px[y * 8 + bIdx * 2 + 1] = b & 0xF;
    }
    // last 2 pixels null (6-byte row only)
    px[y * 8 + 6] = 0; px[y * 8 + 7] = 0;
  }
  return px;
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

function render(slice, decoder, tilesPerRow = 32) {
  const n = Math.floor(slice.length / 32);
  const rows = Math.ceil(n / tilesPerRow);
  const w = tilesPerRow * 8, h = rows * 8;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < n; t++) {
    const tile = decoder(slice, t * 32);
    const tx = (t % tilesPerRow) * 8, ty = Math.floor(t / tilesPerRow) * 8;
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      px[(ty + row) * w + (tx + col)] = tile[row * 8 + col];
    }
  }
  return { px, w, h };
}

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.052';
const BLOCK = process.argv[3] ? parseInt(process.argv[3], 10) : null;
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const tag = label.replace(/[\\/]/g, '_').replace(/\.BIN$/, '');
const euBuf = euFsm.readFile(isoPath), frBuf = frFsm.readFile(isoPath);
const lbas = sectorDiff.map[isoPath] || [];
const ext = extByName[isoPath] ?? 35;
const positions = [];
for (const lba of lbas) {
  if (lba < ext) continue;
  for (let intra = 0; intra < 2048; intra++) {
    const off = (lba - ext) * 2048 + intra;
    if (off >= euBuf.length || off >= frBuf.length) break;
    if (euBuf[off] !== frBuf[off]) positions.push(off);
  }
}
positions.sort((x, y) => x - y);
let cur = [], blocks = [];
for (const p of positions) {
  if (cur.length && p - cur[cur.length - 1] > 64) { blocks.push(cur); cur = []; }
  cur.push(p);
}
if (cur.length) blocks.push(cur);
console.log(isoPath, 'blocks:', blocks.length);

for (let bi = 0; bi < blocks.length; bi++) {
  if (BLOCK !== null && BLOCK !== bi) continue;
  const s = Math.max(0, blocks[bi][0] - 32);
  const take = Math.min(2048 * 32, euBuf.length - s); // max 64K region
  const euSlice = euBuf.slice(s, s + take), frSlice = frBuf.slice(s, s + take);
  for (const [ver, buf] of [['EU', euSlice], ['FR', frSlice]]) {
    for (const [mode, dec] of [['r8', decodeTile], ['c8', decodeTileCol], ['r6', decodeTile6]]) {
      const { px, w, h } = render(buf, dec, 32);
      const f = path.join(OUT, `${tag}_b${bi}_${ver}_${mode}.bmp`);
      bmpGray(px, w, h, f);
    }
  }
  console.log(`  block#${bi} @${blocks[bi][0]} (${blocks[bi].length} B): EU/FR x r8/c8/r6 BMPs in _work/tileview/blocks/`);
}
if (BLOCK !== null && (BLOCK < 0 || BLOCK >= blocks.length)) console.log('UngÃ¼ltiger Block-Index, verfÃ¼gbar: 0..' + (blocks.length - 1));
