// ssfontdb2.js — Die Font-DB: die LINEARE 128-px-Bitmap in 16x16-Rechtecke
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408, BPR = 64, LINES = 244;
const pix = (x, y) => { const b = F[BASE + y * BPR + (x >> 1)] || 0; return (x & 1) ? (b & 0xF) : (b >> 4); };
// Die 16x16-Zellen: 8 Spalten (128 px), 15 Zeilen (240 px)
const COLS = 8, NROWS = 15;
const db = { source: 'PROGRAM.056', base: BASE, width: 128, height: 244, cellW: 16, cellH: 16, layout: 'linear-128px', cells: [] };
for (let r = 0; r < NROWS; r++) for (let c = 0; c < COLS; c++) {
  const bmp = [];
  let ink = 0;
  for (let y = 0; y < 16; y++) {
    let row = '';
    for (let x = 0; x < 16; x++) {
      const v = pix(c * 16 + x, r * 16 + y);
      if (v !== 0 && v !== 0xF) ink++;
      row += v.toString(16);
    }
    bmp.push(row);
  }
  db.cells.push({ id: r * COLS + c, col: c, row: r, ink, bitmap: bmp });
}
fs.writeFileSync('_work/fontdb.json', JSON.stringify(db, null, 1));
console.log('fontdb.json: ' + db.cells.length + ' Zellen (linear-128)');
// Die Dichte-Liste (die Zellen mit Text-Ink)
const top = [...db.cells].sort((a, b) => b.ink - a.ink).slice(0, 10);
console.log('Die dichtesten: ' + top.map(c => '#' + c.id + '(' + c.ink + ')').join(' '));
// Das Sheet (1:1, 8 Spalten = die Original-Anordnung)
const W = 128, H = 240;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmpOut = Buffer.alloc(54 + rs * H);
bmpOut.write('BM', 0); bmpOut.writeUInt32LE(54 + rs * H, 2); bmpOut.writeUInt32LE(54, 10);
bmpOut.writeUInt32LE(40, 14); bmpOut.writeInt32LE(W, 18); bmpOut.writeInt32LE(H, 22);
bmpOut.writeUInt16LE(1, 26); bmpOut.writeUInt16LE(24, 28); bmpOut.writeUInt32LE(rs * H, 34);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const n = pix(x, y);
  const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(30 + n * 9);
  const o = 54 + (H - 1 - y) * rs + x * 3;
  bmpOut[o] = v; bmpOut[o + 1] = v; bmpOut[o + 2] = v;
}
fs.writeFileSync('_work/fontdb.bmp', bmpOut);
console.log('fontdb.bmp (' + W + 'x' + H + ')');
