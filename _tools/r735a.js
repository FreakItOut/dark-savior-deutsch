// r735a.js — PROGRAM.506 nach Bitmap-Font-Kandidaten absuchen (8x8/8x12/8x15/16x16, 1bpp)
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM506.bin');
function density(off, len) { let z = 0; for (let i = 0; i < len; i++) z += (d[off + i] === 0); return z / len; }
// Kandidat: 0x400-0x1000 Bytes, Dichte 30..70%, enthaelt 15- oder 12-Byte-Periode mit Nullglyph
const cands = [];
for (let off = 0; off + 0x800 < d.length; off += 0x10) {
  const den = density(off, 0x800);
  if (den < 0.25 || den > 0.8) continue;
  // Nullglyph: 12 bzw 15 Nullbytes in Folge
  let blank12 = 0, blank15 = 0;
  for (let i = off; i + 15 < off + 0x800; i++) {
    if (d[i] === 0) { let n = 0; while (i + n < off + 0x800 && d[i + n] === 0) n++; if (n >= 15) blank15++; if (n >= 12) blank12++; i += n; }
  }
  cands.push({ off, den, blank12, blank15 });
}
cands.sort((a, b) => (b.blank15 - a.blank15) || (b.blank12 - a.blank12));
console.log('Top-Kandidaten (0x800-Fenster):');
for (const c of cands.slice(0, 20)) console.log('0x' + c.off.toString(16) + '  Dichte=' + c.den.toFixed(2) + '  Null12=' + c.blank12 + '  Null15=' + c.blank15);
