// r385a.js — Punkte-Varianten vergleichen (0-1/4-5  vs  1-2/4-5  vs  2-3/5-6)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = {
  '8x12': { start: 0x15774, w: 8, h: 12, first: 0x21 },
  '8x15': { start: 0x15c3a, w: 8, h: 15, first: 0x21 },
};
function glyph(f, code) {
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
}
const LOWER = { 'ä': 0x61, 'ö': 0x6f, 'ü': 0x75 };
const VARIANTS = {
  A: { cols: [0, 1, 4, 5] },
  B: { cols: [1, 2, 4, 5] },
  C: { cols: [2, 3, 5, 6] },
};
// Zeilen: 8x12 -> [0], 8x15 -> [1,2]; mehrere Woerter untereinander rendern
function makeImage(fontName, variant, rows, words) {
  const f = FONTS[fontName];
  const letters = {};
  for (const c of Object.keys(LOWER)) {
    const g = glyph(f, LOWER[c]).map((r) => r.slice());
    for (const y of rows) for (const x of VARIANTS[variant].cols) g[y][x] = 1;
    letters[c] = g;
  }
  const scale = 8, cellW = (f.w + 1) * scale, cellH = (f.h + 1) * scale;
  const width = Math.max(...words.map((w) => [...w].length)) * cellW;
  const height = words.length * cellH;
  const out = '_work/var_' + fontName + '_' + variant + '.png';
  pngGray(out, width, height, (x, y) => {
    const row = Math.floor(y / cellH), rem = y % cellH;
    const w = words[row];
    if (!w) return 0;
    const ci = Math.floor(x / cellW), gx = Math.floor((x % cellW) / scale), gy = Math.floor(rem / scale);
    const chars = [...w];
    if (ci >= chars.length || gx >= f.w || gy >= f.h) return gy === f.h ? 60 : 0;
    const c = chars[ci];
    const g = letters[c] || glyph(f, c.charCodeAt(0));
    return g[gy][gx] ? 255 : 0;
  });
  console.log(out);
}
const words = ['fürchte', 'wäre', 'Gefängnis'];
for (const font of ['8x12', '8x15']) {
  const rows = font === '8x12' ? [0] : [1, 2];
  for (const v of ['A', 'B', 'C']) makeImage(font, v, rows, words);
}
