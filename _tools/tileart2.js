// tileart2.js — Rendert eine Tile-Region als Pageraster mit VERTICAL PAIRING:
// Zeile j = Tiles [row*W .. row*W+W-1] uebereinander gestapelt (8+8 Reihen = 16 px hoch).
// Ideal fuer 8x16-Glyph-Fonts. CLI: node _tools/tileart2.js <file> <startTile> [rows] [W] [layout]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const frFsm = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const args = process.argv.slice(2);
const file = args[0] || 'D_SAVIOR/PROGRAM.033';
const startT = parseInt(args[1] || '1419', 10);
const rows = parseInt(args[2] || '4', 10);
const W = parseInt(args[3] || '8', 10);
const layout = args[4] || 'r8';
const disc = args[5] === 'fr' ? 'fr' : 'eu';
const fsm = disc === 'fr' ? frFsm : euFsm;
const buf = fsm.readFile(file);

function decodeTile(buf, off, layout) {
  const px = new Uint8Array(64);
  if (layout === 'r8') {
    for (let y = 0; y < 8; y++) for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF; px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  } else {
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF; px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  }
  return px;
}
function tileAt(t) { if (t * 32 + 32 > buf.length) return null; return decodeTile(buf, t * 32, layout); }

console.log(`== ${file} Tile ${startT}, ${rows} Hero-Zeilen à ${W} Tiles ×16px  (Layout ${layout}, Disc ${disc.toUpperCase()}) ==`);
for (let hero = 0; hero < rows; hero++) {
  const tiles = [];
  for (let i = 0; i < W; i++) tiles.push(tileAt(startT + hero * W + i));
  const out = [];
  for (let r = 0; r < 16; r++) {
    let line = '';
    const which = Math.floor(r / 8);        // 0=obere Tile-Haelfte, 1=untere
    for (let i = 0; i < W; i++) {
      const px = tiles[i]; if (!px) { line += '........ '; continue; }
      const rr = r % 8;
      for (let c = 0; c < 8; c++) line += px[which * 64 + rr * 8 + c] === 0 ? '.' : (px[which * 64 + rr * 8 + c] <= 3 ? '#' : '@');
      line += ' ';
    }
    out.push((r < 10 ? ' ' : '') + r + ' ' + line);
  }
  console.log(out.join('\n'));
  console.log('');
}
