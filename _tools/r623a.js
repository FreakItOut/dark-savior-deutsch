// r623a.js - VDP2-VRAM und WRAM-L (geswappt) aus dem Buch-State als Bilder rendern
const fs = require('fs');
const zlib = require('zlib');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Math.max(0, Math.min(255, get(x, y) | 0)); }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
const vdp2 = 0x1c7bca + 12;
console.log('VDP2-Nutzdaten ab 0x' + vdp2.toString(16));
// 16bpp, verschiedene Breiten
for (const w of [256, 512, 1024]) {
  pngGray('_work/vdp2_16_' + w + '.png', w, Math.min(300, Math.floor((ss.length - vdp2) / (w * 2))), (x, y) => {
    const v = ss.readUInt16BE(vdp2 + (y * w + x) * 2);
    // BGR555
    const r = (v & 0x1f) * 8, g = ((v >> 5) & 0x1f) * 8, b = ((v >> 10) & 0x1f) * 8;
    return (r * 3 + g * 6 + b) / 10;
  });
}
// WRAM-L geswappt, 4bpp
const wl = fs.readFileSync('_work/buch1_wraml_sw.bin');
for (const w of [256, 512]) {
  pngGray('_work/wlsw_' + w + '.png', w, 256, (x, y) => {
    const from = 0x2d4000 - 0x200000;
    const byte = wl[from + y * (w / 2) + (x >> 1)];
    const v = (x & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
