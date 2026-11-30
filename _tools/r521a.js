// r521a.js — VDP1-VRAM aus dem Buch-State als Kacheln rendern (Font-/Sprite-Atlas)
const fs = require('fs');
const zlib = require('zlib');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const tag = ss.indexOf(Buffer.from('VDP1'));
console.log('VDP1-Tag @0x' + tag.toString(16));
// Nutzdaten beginnen nach Tag + 12 (wie bei OTHR)
const base = tag + 12;
console.log('VRAM ab 0x' + base.toString(16));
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
// 4bpp 8x8 Kacheln (32 B), 16 pro Zeile
function tiles(path, from, count, perRow, scale) {
  const cw = 8 * scale + 1, ch = 8 * scale + 1;
  pngGray(path, perRow * cw, Math.ceil(count / perRow) * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
    if (t >= count) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= 8 || ly >= 8) return 60;
    const byte = ss[from + t * 32 + ly * 4 + (lx >> 1)];
    const v = (lx & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
tiles('_work/vdp1_tiles_a.png', base, 512, 16, 3);
tiles('_work/vdp1_tiles_b.png', base + 0x4000, 512, 16, 3);
tiles('_work/vdp1_tiles_c.png', base + 0x10000, 512, 16, 3);
