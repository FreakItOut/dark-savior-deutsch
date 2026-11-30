// ssfontdb.js — DIE FONT-DATENBANK: die 056-Bank als strukturiertes JSON + Sheet
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408, LEN = 15616, CELL = 128;
const cells = Math.floor(LEN / CELL);

// Die Zelle = 4 Tiles à 32 B: die Saturn-Ordnung [TL, BL, TR, BR]
function nib(off) { const b = F[off] || 0; return b; }
function cellBitmap(c) {
  const base = BASE + c * CELL;
  const px = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    for (let x = 0; x < 16; x++) {
      const tile = (x < 8 ? 0 : 1) + (y < 8 ? 0 : 1) * 2; // [TL,BL,TR,BR]: TL=0, TR=1, BL=2, BR=3
      const order = [0, 2, 1, 3]; // [TL,BL,TR,BR] -> index
      const t = order[tile];
      const ty = y % 8, tx = x % 8;
      const b = F[base + t * 32 + ty * 4 + (tx >> 1)] || 0;
      row.push((tx & 1) ? (b & 0xF) : (b >> 4));
    }
    px.push(row);
  }
  return px;
}
const db = { source: 'PROGRAM.056', base: BASE, cellSize: 16, tileOrder: 'TL,BL,TR,BR', cells: [] };
for (let c = 0; c < cells; c++) {
  const bmp = cellBitmap(c);
  // Die Dichte
  let ink = 0;
  for (const row of bmp) for (const v of row) if (v !== 0xF && v !== 0) ink++;
  db.cells.push({ id: c, addr: BASE + c * CELL, ink, bitmap: bmp.map(r => r.map(v => v.toString(16)).join('')) });
}
fs.writeFileSync('_work/fontdb.json', JSON.stringify(db, null, 1));
console.log('fontdb.json: ' + cells + ' Zellen, inkl. Bitmaps');

// Das Sheet: 16 Spalten x n Zeilen
const COLS = 16, rows = Math.ceil(cells / COLS);
const W = COLS * 16, H = rows * 16;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmpOut = Buffer.alloc(54 + rs * H);
bmpOut.write('BM', 0); bmpOut.writeUInt32LE(54 + rs * H, 2); bmpOut.writeUInt32LE(54, 10);
bmpOut.writeUInt32LE(40, 14); bmpOut.writeInt32LE(W, 18); bmpOut.writeInt32LE(H, 22);
bmpOut.writeUInt16LE(1, 26); bmpOut.writeUInt16LE(24, 28); bmpOut.writeUInt32LE(rs * H, 34);
for (let c = 0; c < cells; c++) {
  const b = cellBitmap(c);
  const gx = (c % COLS) * 16, gy = Math.floor(c / COLS) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const n = b[y][x] & 0xF;
    const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(30 + n * 9);
    const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
    bmpOut[o] = v; bmpOut[o + 1] = v; bmpOut[o + 2] = v;
  }
}
fs.writeFileSync('_work/fontdb.bmp', bmpOut);
console.log('fontdb.bmp: ' + W + 'x' + H);
