// sswidthscan.js — Der Breiten-Scan: welche Texturbreite erzeugt saubere Textzeilen-Baender?
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const V1 = blocks.find(b => b.tag === 'VDP1');
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const BASE = 0x51400, LEN = 0x1400;

// Die Ink-Dichte pro 8x8-Tile (die Werte 1-9 = die Textink)
const tiles = [];
for (let t = 0; t < LEN / 32; t++) {
  let c = 0;
  for (let k = 0; k < 32; k++) {
    const b = A.ss[A.V1VRAM + BASE + t * 32 + k];
    for (const n of [b >> 4, b & 0xF]) if (n >= 1 && n <= 9) c++;
  }
  tiles.push(c);
}
const dig = c => c === 0 ? '.' : c < 6 ? '1' : c < 14 ? '2' : c < 24 ? '3' : c < 36 ? '4' : '5';

console.log('=== Die Breiten-Hypothesen: die Tile-Grids (die Textzeilen = die dichten Baender) ===');
for (const W of [88, 112, 128, 176, 224, 256, 320, 352, 448, 704]) {
  const tpr = W / 8, rows = Math.floor(tiles.length / tpr);
  let emptyRows = 0;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    let line = '', ink = 0;
    for (let c = 0; c < tpr; c++) { const d = dig(tiles[r * tpr + c]); line += d; if (d === '.') ink++; }
    if (ink === tpr) emptyRows++;
    grid.push(line);
  }
  console.log('\n--- ' + W + ' px (' + rows + ' Tile-Zeilen, ' + emptyRows + ' leer) Score=' + (emptyRows / rows).toFixed(2) + ' ---');
  for (const g of grid) console.log(g);
}
