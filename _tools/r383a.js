// r383a.js — Varianten der Umlaut-Punkte vergleichen (Aktuell vs zentriert)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21 },
];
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
// Variante: Punkte zentriert ueber der Tinte des Grundbuchstabens
function umlautVariant(base, f, upper, dots) {
  const rows = Array.from({ length: f.h }, () => new Array(f.w).fill(0));
  const shift = upper ? 2 : 0;
  for (let y = 0; y < f.h; y++) {
    const sy = y - shift;
    if (sy < 0 || sy >= f.h) continue;
    for (let x = 0; x < f.w; x++) rows[y][x] = base[sy][x];
  }
  for (const y of dots.rows) for (const x of dots.cols) rows[y][x] = 1;
  return rows;
}
const DOTS_LOWER = { rows: [1, 2], cols: [1, 2, 4, 5] };
const DOTS_UPPER = { rows: [1, 2], cols: [1, 2, 5, 6] };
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
const MAP = { 'ä': [0x5b, 0x61, false], 'ö': [0x5c, 0x6f, false], 'ü': [0x5d, 0x75, false], 'Ä': [0x5f, 0x41, true], 'Ö': [0x60, 0x4f, true], 'Ü': [0x7b, 0x55, true] };
function render(f, text, scale, variant, out) {
  const glyphs = {};
  for (const c of text) {
    if (MAP[c]) {
      if (variant === 'alt') glyphs[c] = glyph(f, MAP[c][0]);
      else {
        const base = glyph(f, MAP[c][1]);
        const dots = MAP[c][2] ? DOTS_UPPER : DOTS_LOWER;
        const d = { rows: dots.rows.filter((r) => r < f.h), cols: dots.cols };
        if (!MAP[c][2] && f.h === 12) d.rows = [0];
        glyphs[c] = umlautVariant(base, f, MAP[c][2], d);
      }
    } else if (!glyphs[c]) glyphs[c] = glyph(f, c.charCodeAt(0));
  }
  const chars = [...text];
  const W = chars.length * (f.w + 1) * scale, H = (f.h + 4) * scale;
  pngGray(out, W, H, (x, y) => {
    const ci = Math.floor(x / ((f.w + 1) * scale));
    if (ci >= chars.length) return 0;
    const gx = Math.floor((x % ((f.w + 1) * scale)) / scale), gy = Math.floor(y / scale) - 1;
    if (gx >= f.w || gy < 0 || gy >= f.h) return 40;
    return glyphs[chars[ci]][gy][gx] ? 255 : 0;
  });
  console.log(out);
}
for (const f of FONTS) {
  for (const [v, tag] of [['alt', 'alt'], ['neu', 'neu']]) {
    render(f, 'Der berühmte', 6, v, '_work/vgl_' + f.name + '_' + tag + '_1.png');
    render(f, 'Gefängnisinsel', 6, v, '_work/vgl_' + f.name + '_' + tag + '_2.png');
    render(f, 'Ärger Öl Übel', 6, v, '_work/vgl_' + f.name + '_' + tag + '_3.png');
  }
}
