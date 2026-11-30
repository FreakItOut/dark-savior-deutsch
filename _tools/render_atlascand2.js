// render_atlascand2.js - Rendert Top-Kandidaten + HTML-Report fÃ¼r schnelle Visual-Pruefung.
// Output: _work/tileview/atlas/render_*.bmp + report.html
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const OUT = path.join(ROOT, '_work', 'tileview', 'atlas');
fs.mkdirSync(OUT, { recursive: true });

const cands = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'font_candidates2.json'), 'utf8'));
const N = parseInt(process.argv[2] || '8', 10);

function decodeTile(buf, off, layout) {
  const px = new Uint8Array(64);
  if (layout === 'r8') {
    for (let y = 0; y < 8; y++) for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF;
      px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  } else {
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF;
      px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  }
  return px;
}
function bmpMask(px, w, h, file) {
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + 8 + dataSize);
  buf.write('BM', 0);
  buf.writeUInt32LE(54 + 8 + dataSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(8 + 54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18); buf.writeInt32LE(-h, 22);
  buf.writeUInt16LE(1, 26); buf.writeUInt16LE(1, 28);
  buf.writeUInt32LE(0, 30); buf.writeUInt32LE(dataSize, 34);
  buf.writeInt32LE(3780, 38); buf.writeInt32LE(3780, 42);
  buf.writeUInt32LE(2, 46); buf.writeUInt32LE(2, 50);
  buf.writeUInt8(255, 54 + 0); buf.writeUInt8(255, 54 + 1); buf.writeUInt8(255, 54 + 2); buf.writeUInt8(0, 54 + 3);
  buf.writeUInt8(0, 54 + 4);   buf.writeUInt8(0, 54 + 5);   buf.writeUInt8(0, 54 + 6);   buf.writeUInt8(0, 54 + 7);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    buf.writeUInt8(px[y * w + x] === 0 ? 0 : 1, 54 + 8 + y * rowSize + x);
  }
  fs.writeFileSync(file, buf);
}

const tilesPerRow = 32, rows = 4; // 128 tiles je BMP
const report = [];
for (const r of cands.slice(0, N)) {
  const buf = euFsm.readFile(r.label);
  const s = r.start * 32;
  const nT = Math.min(tilesPerRow * rows, r.len);
  for (const layout of ['r8', 'c8']) {
    const px = Buffer.alloc(tilesPerRow * 8 * rows * 8, 0);
    for (let t = 0; t < nT; t++) {
      const tile = decodeTile(buf, s + t * 32, layout);
      const tx = (t % tilesPerRow) * 8, ty = Math.floor(t / tilesPerRow) * 8;
      for (let row2 = 0; row2 < 8; row2++) for (let col2 = 0; col2 < 8; col2++) {
        px[(ty + row2) * tilesPerRow * 8 + (tx + col2)] = tile[row2 * 8 + col2];
      }
    }
    const tag = r.label.replace(/[\\/]/g, '_') + '_t' + r.start;
    const fname = tag + '_' + layout + '_m.bmp';
    bmpMask(px, tilesPerRow * 8, rows * 8, path.join(OUT, fname));
    report.push({ tag: r.label, start: r.start, len: r.len, layout, file: fname });
    console.log(`  ${r.label}@t${r.start} ${layout} → ${fname}`);
  }
}
// HTML report
const html = ['<html><head><meta charset="utf-8"><title>Atlas Candidates</title></head><body>'];
html.push('<h1>Font-Atlas-Kandidaten (Top ' + N + ')</h1>');
for (const r of report) {
  html.push(`<h3>${r.tag}</h3>`);
  html.push(`<img src="${r.file}" alt="${r.tag}" style="border:1px solid #888; image-rendering:pixelated; max-width:100%"><br>`);
}
html.push('</body></html>');
fs.writeFileSync(path.join(OUT, 'report.html'), html.join('\n'));
console.log('HTML report → ' + path.join(OUT, 'report.html'));
