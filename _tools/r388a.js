// r388a.js — 8x15: 1px- vs 2px-Punkte, und 8x12 mit Punktzeile 1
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
const LOWER = { 'ä': 0x61, 'ö': 0x6f, 'ü': 0x75, 'Ä': 0x41, 'Ö': 0x4f, 'Ü': 0x55 };
const STD = {
  '8x12': { rows: [1], colsLow: [0, 1, 4, 5], colsUp: [1, 2, 5, 6] },
  '8x15': { rows: [1, 2], colsLow: [1, 4], colsUp: [2, 5] },
};
function makeImage(fontName, variant, words) {
  const f = FONTS[fontName], s = STD[fontName];
  const letters = {};
  for (const c of Object.keys(LOWER)) {
    let g = glyph(f, LOWER[c]).map((r) => r.slice());
    const upper = c === c.toUpperCase();
    if (upper) {
      const shift = 2;
      g = Array.from({ length: f.h }, () => new Array(8).fill(0));
      const base = glyph(f, LOWER[c]);
      for (let y = 0; y < f.h; y++) { const sy = y - shift; if (sy >= 0 && sy < f.h) g[y] = base[sy].slice(); }
    }
    const cols = variant === 'px1' && fontName === '8x15' ? (upper ? [2, 5] : [1, 4]) : (upper ? s.colsUp : s.colsLow);
    const rows = fontName === '8x15' ? (upper ? [0, 1] : s.rows) : s.rows;
    for (const y of rows) for (const x of cols) g[y][x] = 1;
    letters[c] = g;
  }
  const scale = 8, cellW = (f.w + 1) * scale, cellH = (f.h + 2) * scale;
  const width = Math.max(...words.map((w) => [...w].length)) * cellW;
  const out = '_work/px_' + fontName + '_' + variant + '.png';
  pngGray(out, width, words.length * cellH, (x, y) => {
    const row = Math.floor(y / cellH), rem = y % cellH, w = words[row];
    if (!w) return 0;
    const ci = Math.floor(x / cellW), gx = Math.floor((x % cellW) / scale), gy = Math.floor(rem / scale);
    const chars = [...w];
    if (ci >= chars.length || gx >= f.w || gy >= f.h) return gy === f.h ? 60 : 10;
    const g = letters[chars[ci]] || glyph(f, chars[ci].charCodeAt(0));
    return g[gy][gx] ? 255 : 0;
  });
  console.log(out);
}
for (const font of ['8x12', '8x15']) for (const v of ['px2', 'px1']) makeImage(font, v, ['fürchte wäre', 'Ärger Öl übel']);
