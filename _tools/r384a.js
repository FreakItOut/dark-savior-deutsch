// r384a.js — Nahaufnahme: einzelne Umlaut-Woerter alt/neu (8x15, 10x Zoom)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const f = { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 };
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
function withDots(base, cols, rows) {
  const g = base.map((r) => r.slice());
  for (const y of rows) for (const x of cols) g[y][x] = 1;
  return g;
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
const ALT = { 'ä': [0x5b, 0x61], 'ö': [0x5c, 0x6f], 'ü': [0x5d, 0x75] };
const CNT = { 'ä': [1, 2, 4, 5], 'ö': [1, 2, 4, 5], 'ü': [1, 2, 4, 5] };
function buildMap(variant, text) {
  const m = {};
  for (const c of text) {
    if (ALT[c]) {
      if (variant === 'alt') m[c] = glyph(ALT[c][0]);
      else m[c] = withDots(glyph(ALT[c][1]), CNT[c], [1, 2]);
    } else if (!m[c]) m[c] = glyph(c.charCodeAt(0));
  }
  return m;
}
function render(text, variant, out, scale) {
  const m = buildMap(variant, text);
  const chars = [...text];
  const W = chars.length * (f.w + 1) * scale, H = (f.h + 2) * scale;
  pngGray(out, W, H, (x, y) => {
    const ci = Math.floor(x / ((f.w + 1) * scale));
    if (ci >= chars.length) return 10;
    const gx = Math.floor((x % ((f.w + 1) * scale)) / scale), gy = Math.floor(y / scale);
    if (gx >= f.w || gy >= f.h) return 45;
    return m[chars[ci]][gy][gx] ? 255 : 0;
  });
  console.log(out);
}
for (const w of ['fürchte', 'näher', 'wäre']) {
  render(w, 'alt', '_work/nah_alt_' + w + '.png', 10);
  render(w, 'neu', '_work/nah_neu_' + w + '.png', 10);
}
