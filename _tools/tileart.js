// tileart.js — Rendert Tiles ALS CONSOLE-ASCII-ART (# = sonstige Palette, . = Palette 0)
// Damit koennen wir (KI + User im Log) Buchstaben im Font-Atlas direkt lesen — ohne BMP.
// CLI: node _tools/tileart.js <file> <tileOffset> [tiles] [layout r8|c8]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const file = process.argv[2] || 'D_SAVIOR/PROGRAM.023';
const startT = parseInt(process.argv[3] || '1083', 10);
const nTiles = Math.min(parseInt(process.argv[4] || '24', 10), 64);
const layout = process.argv[5] || 'r8';
const buf = euFsm.readFile(file);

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
// 4 Tiles nebeneinander
const perGroup = 4;
console.log(`== ${file} Tile ${startT}.. ${nTiles} Tiles, Layout=${layout} (#=Palette>0, .=Palette0) ==`);
for (let g = 0; g < nTiles; g += perGroup) {
  const rows = [];
  for (let r = 0; r < 8; r++) rows.push('');
  for (let k = 0; k < perGroup; k++) {
    const t = startT + g + k; if (t * 32 + 32 > buf.length) break;
    const px = decodeTile(buf, t * 32, layout);
    for (let r = 0; r < 8; r++) {
      let s = '';
      for (let c = 0; c < 8; c++) s += px[r * 8 + c] === 0 ? '.' : (px[r * 8 + c] <= 3 ? '#' : '@');
      rows[r] += s + ' ';
    }
  }
  for (const r of rows) console.log(r);
  const tags = []; for (let k = 0; k < perGroup; k++) tags.push('t' + (startT + g + k));
  console.log('   ' + tags.map(t => t.padEnd(8)).join(''));
}
