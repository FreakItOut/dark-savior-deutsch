// r433a.js — WRAM-L als 4bpp-Bitmap rendern (Buchseite sichtbar machen)
const fs = require('fs');
const zlib = require('zlib');
const wl = fs.readFileSync('_work/buch2_wraml.bin');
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
function render(path, from, width, rows, scale) {
  pngGray(path, width * scale, rows * scale, (x, y) => {
    const px = Math.floor(x / scale), py = Math.floor(y / scale);
    const byte = wl[from + py * (width / 2) + (px >> 1)];
    const v = (px & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
// 0x2D0000..0x2D8000 als 4bpp, Breite 512 Pixel (256 Bytes/Zeile)
render('_work/buch_4bpp_512.png', 0x2d0000, 512, 256, 1);
render('_work/buch_4bpp_256.png', 0x2d0000, 256, 256, 1);
render('_work/buch_4bpp_1024.png', 0x2d0000, 1024, 128, 1);
