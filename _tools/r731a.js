// r730a.js — VDP1-Framebuffer aus menu.yss als RGB555 rendern
const fs = require('fs');
const zlib = require('zlib');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const VDP1 = 0x107b9a;
function pngRGB(path, w, h, get) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const [r, g, b] = get(x, y);
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = tab[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
const p = VDP1 + 0x34 + 0x80000;
for (const [w, h] of [[320, 224], [512, 256], [352, 240]]) {
  pngRGB('_work/fb2_' + w + 'x' + h + '.png', w, h, (x, y) => {
    const o = p + (y * w + x) * 2;
    if (o + 1 >= ss.length) return [0, 0, 0];
    const v = ss.readUInt16LE(o);
    return [((v >> 10) & 31) * 8, ((v >> 5) & 31) * 8, (v & 31) * 8];
  });
}
