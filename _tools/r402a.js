// r402a.js — Vergleich: "für den Tod" mit alter (2) und neuer (7) Breite fuer ue
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const f = { start: 0x15c3a, w: 8, h: 15, first: 0x21, table: 0x16207 };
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
const width = (code) => (code === 0x20 ? 4 : P4[f.table + (code - f.first)]);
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
const MAP = { 'ä': 0x5b, 'ö': 0x5c, 'ü': 0x5d, 'ß': 0x5e, 'Ä': 0x5f, 'Ö': 0x60, 'Ü': 0x7b };
const LINES = ['für den Tod', 'dass eines der', 'für den Tod'];
function layout(text, oldWidth) {
  const chars = [...text].map((c) => (MAP[c] || c.charCodeAt(0)));
  const pos = [];
  let x = 0;
  for (const code of chars) {
    pos.push(x);
    const w = (code === 0x5d && oldWidth) ? 2 : width(code);
    x += w + 3;
  }
  return { chars, pos, total: x };
}
const scale = 6;
const pad = 12;
let maxW = 0;
const layouts = LINES.map((t, i) => {
  const L = layout(t, i === 0);   // erste Zeile = alte Breite
  maxW = Math.max(maxW, L.total);
  return L;
});
const lineH = (f.h + 3) * scale;
pngGray('_work/breite_vergleich.png', maxW * scale + pad * 2, lineH * layouts.length + pad, (x, y) => {
  const row = Math.floor(y / lineH);
  if (row >= layouts.length) return 10;
  const L = layouts[row];
  const gy = Math.floor((y % lineH) / scale);
  if (gy >= f.h) return (y % lineH) < scale * 1 ? 45 : 10;
  const gx = Math.floor((x - pad) / scale);
  if (gx < 0) return 10;
  // Zeichen finden
  for (let c = L.chars.length - 1; c >= 0; c--) {
    const start = L.pos[c] * scale - pad + pad;
    if (gx >= L.pos[c] && gx < L.pos[c] + 8) {
      const g = glyph(L.chars[c]);
      return g[gy][gx - L.pos[c]] ? 255 : 10;
    }
  }
  return 10;
});
console.log('_work/breite_vergleich.png  (Zeile 1 = ALT: ue mit Breite 2, Zeile 3 = NEU: Breite 7)');
