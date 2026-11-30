// r729a.js — VDP2/ VDP1 VRAM aus menu.yss rendern (Kachelgitter)
const fs = require('fs');
const zlib = require('zlib');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const VDP2 = 0x1c7bda, VDP1 = 0x107b9a;
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = tab[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
// Kacheln: t=0..n-1, gb Bytes je Kachel, Pixelgetter (lx,ly)->0..15
function grid(path, buf, base, bytes, bpp, w, h, perRow, scale) {
  const gb = Math.ceil(w * h * bpp / 8);
  const tiles = Math.floor(bytes / gb);
  const cw = w * scale + 1, ch = h * scale + 1;
  const rows = Math.ceil(tiles / perRow);
  pngGray(path, perRow * cw, rows * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
    if (t >= tiles) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= w || ly >= h) return 80;
    const p = base + t * gb + ly * (w * bpp >> 3) + ((lx * bpp) >> 3);
    if (bpp === 4) { const b = buf[p]; return ((lx & 1) ? (b & 15) : (b >> 4)) * 17; }
    if (bpp === 8) return buf[p];
    const b = buf[p]; return ((b >> (7 - (lx & 7))) & 1) ? 255 : 0;
  });
  console.log(path + '  tiles=' + tiles);
}
const CH = 0x20000;
for (let i = 0; i < 4; i++) {
  grid('_work/vdp2_' + i + '_4bpp.png', ss, VDP2 + i * CH, CH, 4, 8, 8, 64, 3);
  grid('_work/vdp2_' + i + '_8bpp.png', ss, VDP2 + i * CH, CH, 8, 8, 8, 64, 3);
}
for (let i = 0; i < 3; i++) {
  grid('_work/vdp1_' + i + '_4bpp.png', ss, VDP1 + i * CH, CH, 4, 8, 8, 64, 3);
  grid('_work/vdp1_' + i + '_8bpp.png', ss, VDP1 + i * CH, CH, 8, 8, 8, 64, 3);
}
