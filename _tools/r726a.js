// r726a.js — Menue-State: Puffer 0x0606xxxx als Kacheln rendern (Font?)
const fs = require('fs');
const zlib = require('zlib');
const wh = fs.readFileSync('_work/menu_wramh_sw.bin');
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
function renderTiles(path, ram, bytes, bpp, w, h, perRow, scale) {
  const off = ram - 0x06000000;
  const gb = Math.ceil(w * h * bpp / 8);
  const tiles = Math.floor(bytes / gb);
  const cw = w * scale + 1, ch = h * scale + 1;
  pngGray(path, perRow * cw, Math.ceil(tiles / perRow) * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
    if (t >= tiles) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= w || ly >= h) return 60;
    if (bpp === 1) {
      const byte = wh[off + t * gb + ((ly * w + lx) >> 3)];
      return ((byte >> (7 - ((ly * w + lx) & 7))) & 1) ? 255 : 0;
    }
    const byte = wh[off + t * gb + (ly * (w >> 1)) + (lx >> 1)];
    const v = (lx & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
  console.log(path);
}
for (const ram of [0x0606b000, 0x06060000, 0x06068000, 0x06069000, 0x0606a000]) {
  const tag = ram.toString(16);
  renderTiles('_work/menu_' + tag + '_8x12.png', ram, 0x2000, 1, 8, 12, 16, 3);
  renderTiles('_work/menu_' + tag + '_4bpp.png', ram, 0x2000, 4, 8, 8, 16, 3);
}
