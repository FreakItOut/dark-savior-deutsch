// r389a.js — Grossbuchstaben: shift1 + Punktzeilen 0,1 (beide Schriften)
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
const UP = { 'Ä': 0x41, 'Ö': 0x4f, 'Ü': 0x55 };
const LOW = { 'ä': 0x61, 'ö': 0x6f, 'ü': 0x75 };
function makeImage(fontName, words, upShift, upRows, lowRows, out) {
  const f = FONTS[fontName];
  const letters = {};
  for (const c of Object.keys(UP)) {
    const base = glyph(f, UP[c]);
    const g = Array.from({ length: f.h }, () => new Array(8).fill(0));
    for (let y = 0; y < f.h; y++) { const sy = y - upShift; if (sy >= 0 && sy < f.h) g[y] = base[sy].slice(); }
    for (const y of upRows) for (const x of [1, 2, 5, 6]) g[y][x] = 1;
    letters[c] = g;
  }
  for (const c of Object.keys(LOW)) {
    const g = glyph(f, LOW[c]).map((r) => r.slice());
    for (const y of lowRows) for (const x of [0, 1, 4, 5]) g[y][x] = 1;
    letters[c] = g;
  }
  const scale = 8, cellW = (f.w + 1) * scale, cellH = (f.h + 2) * scale;
  const width = Math.max(...words.map((w) => [...w].length)) * cellW;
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
makeImage('8x12', ['Ärger Öl Übel', 'fürchte wäre'], 1, [0, 1], [1], '_work/up12_shift1.png');
makeImage('8x15', ['Ärger Öl Übel', 'fürchte wäre'], 1, [0, 1], [1, 2], '_work/up15_shift1.png');
makeImage('8x15', ['Ärger Öl Übel', 'fürchte wäre'], 2, [1, 2], [1, 2], '_work/up15_shift2.png');
