// r270a.js — VDP1-Block aus dem Save State als Bild rendern
const fs = require('fs');
const zlib = require('zlib');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');

function pngRGB(path, w, h, get) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const [r, g, b] = get(x, y);
      raw[y * (w * 3 + 1) + 1 + x * 3] = r;
      raw[y * (w * 3 + 1) + 2 + x * 3] = g;
      raw[y * (w * 3 + 1) + 3 + x * 3] = b;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; }
  const crc = buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => {
    const l = Buffer.alloc(4); l.writeUInt32BE(d.length);
    const td = Buffer.concat([Buffer.from(t, 'latin1'), d]);
    const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td));
    return Buffer.concat([l, td, cb]);
  };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path + ' ' + w + 'x' + h);
}

const VDP1 = 0x107b8a + 12;
console.log('VDP1-Block ab 0x' + VDP1.toString(16) + ', Groesse 0x' + (0xc0034).toString(16));
const vram = ss.slice(VDP1, VDP1 + 524288);

function render(name, base, swapBytes, rgbOrder) {
  const w = 320, h = 224;
  pngRGB('_work/vdp1_' + name + '.png', w, h, (x, y) => {
    const o = base + (y * 512 + x * 2);
    let a = vram[o], b = vram[o + 1];
    if (swapBytes) { const t = a; a = b; b = t; }
    const v = (a << 8) | b;
    let r, g, bl;
    if (rgbOrder === 'bgr') { r = (v & 31) << 3; g = ((v >> 5) & 31) << 3; bl = ((v >> 10) & 31) << 3; }
    else { bl = (v & 31) << 3; g = ((v >> 5) & 31) << 3; r = ((v >> 10) & 31) << 3; }
    return [r, g, bl];
  });
}
render('a_0_rgb', 0, false, 'rgb');
render('b_0_bgr', 0, false, 'bgr');
render('c_0_rgb_swap', 0, true, 'rgb');
render('d_256k_rgb', 262144, false, 'rgb');
render('e_256k_bgr', 262144, false, 'bgr');
