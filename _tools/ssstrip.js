// ssstrip.js — Das komplette VRAM als 4bpp-Streifen (352 breit) rendern
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const CRAM = 0x247cfa; // die CRAM = die VRAM+0x80000+0x124 (die Bestätigung: die Farb-Bänder!)

// Die Palette laden (die 256 Farben? die CRAM = die 4 KB = 2048 Farben)
function pal(i) {
  const v = ss[CRAM + i * 2] | (ss[CRAM + i * 2 + 1] << 8);
  return [((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8];
}

const W = 352;
const totalBytes = 0x80000;
const rows = Math.floor(totalBytes / (W / 2)); // 352 px = 176 B/row
const H = rows; // 2340 rows?! — 0x80000/176 = 2925 — hmm — die VRAM = 0x80000 = 524288/176 = 2979 rows — das Bild = RIESENDIG

// Die Skalierung: 1/4 → die 88 px breit? — NEIN: der Render = die 1:1, aber die max-BMP = OK (die BMP = groß!)
// Der Render in 2 Hälften, die jeweils 1470 rows
for (const half of [0, 1]) {
  const startRow = half * Math.floor(rows / 2);
  const endRow = (half + 1) * Math.floor(rows / 2);
  const hh = endRow - startRow;
  const buf = Buffer.alloc(54 + W * 3 * hh);
  buf.write('BM', 0);
  buf.writeUInt32LE(buf.length, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(W, 18);
  buf.writeInt32LE(hh, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(W * 3 * hh, 34);
  for (let y = 0; y < hh; y++) {
    const vr = startRow + y;
    for (let x = 0; x < W; x++) {
      // Das 4bpp: 2 px/Byte, die 176 B/row
      const b = ss[VRAM + vr * (W / 2) + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      const p = nib === 0 ? [255, 255, 255] : pal(nib);
      const dst = 54 + ((hh - 1 - y) * W + x) * 3;
      buf[dst] = p[2]; buf[dst + 1] = p[1]; buf[dst + 2] = p[0];
    }
  }
  fs.writeFileSync('_work/ss_strip' + half + '.bmp', buf);
  console.log('Streifen ' + half + ': die rows ' + startRow + '-' + endRow + ' (die VRAM+0x' + (startRow * (W / 2)).toString(16) + ')');
}
