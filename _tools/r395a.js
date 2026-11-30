// r395a.js — Vergleichsbild: 4 Punkt-Varianten (8x15) fuer die Rueckfrage
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const f = { start: 0x15c3a, w: 8, h: 15, first: 0x21 };
function glyph(code) {
  const rows = [];
  const o = f.start + (code - f.first) * f.h;
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      r.push((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
// Varianten: Punktspalten (je 2 Pixel) und Zeilen
const VARIANTS = [
  { tag: 'A', cols: [0, 1, 4, 5], rows: [1, 2] },  // aktuell
  { tag: 'B', cols: [1, 2, 4, 5], rows: [1, 2] },
  { tag: 'C', cols: [0, 1, 5, 6], rows: [1, 2] },
  { tag: 'D', cols: [1, 4], rows: [1, 2] },        // wie der i-Punkt (1 px)
];
const WORDS = ['für den', 'wäre', 'Gefängnis'];
function make(v, rowIdx, totalRows) {
  const g = {};
  for (const c of ['ä', 'ö', 'ü']) {
    const base = glyph(c === 'ä' ? 0x61 : c === 'ö' ? 0x6f : 0x75);
    const rows = base.map((r) => r.slice());
    for (const y of v.rows) for (const x of v.cols) rows[y][x] = 1;
    g[c] = rows;
  }
  return g;
}
const scale = 6, cellW = (f.w + 1) * scale, lineH = (f.h + 2) * scale;
const W = Math.max(...WORDS.map((w) => [...w].length)) * cellW;
const H = (WORDS.length * VARIANTS.length) * lineH;
const img = [];
for (const v of VARIANTS) for (const w of WORDS) img.push({ v, w });
pngGray('_work/umlaut_varianten.png', W, H, (x, y) => {
  const idx = Math.floor(y / lineH);
  if (idx >= img.length) return 0;
  const { v, w } = img[idx];
  const g = make(v);
  const rem = y % lineH;
  const chars = [...w];
  const ci = Math.floor(x / cellW), gx = Math.floor((x % cellW) / scale), gy = Math.floor(rem / scale);
  if (ci >= chars.length || gx >= f.w || gy >= f.h) return gy === f.h ? 55 : 12;
  const c = chars[ci];
  const glyphRows = g[c] || glyph(c.charCodeAt(0));
  return glyphRows[gy][gx] ? 255 : 0;
});
console.log('Reihenfolge: A/fuer den, A/waere, A/Gefaengnis, B/..., C/..., D/...');
