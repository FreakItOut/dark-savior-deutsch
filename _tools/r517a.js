// r517a.js — Breitentabelle 0x1E460 (0BOOT) und Umgebung; Glyphen rendern
const fs = require('fs');
const zlib = require('zlib');
const boot = fs.readFileSync('_work/0BOOT_eu.bin');
function hex(a, b) {
  for (let p = a; p < b; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = boot[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
console.log('Umgebung 0x1E440..0x1E500:');
hex(0x1e440, 0x1e500);
console.log('\nUmgebung 0x1E4E0..0x1E560 (nach der Tabelle):');
hex(0x1e4e0, 0x1e560);
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
// 16x16 1bpp Glyphen (32 B), 16 Spalten, 2x Zoom
const from = 0x1e560, tiles = 256, perRow = 16, scale = 2;
const cw = 16 * scale + 1, ch = 16 * scale + 1;
pngGray('_work/font16_1e560.png', perRow * cw, Math.ceil(tiles / perRow) * ch, (x, y) => {
  const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
  const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
  if (lx >= 16 || ly >= 16) return 60;
  const byte = boot[from + t * 32 + ly * 2 + (lx >> 3)];
  return ((byte >> (7 - (lx & 7))) & 1) ? 255 : 0;
});
