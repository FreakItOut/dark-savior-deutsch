// r399a.js — Textzeile aus dem Original-Screenshot als ASCII zeigen (Abstaende messen)
const fs = require('fs');
const zlib = require('zlib');
function readPNG(file) {
  const b = fs.readFileSync(file);
  let p = 8, w = 0, h = 0, bpp = 3, idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p);
    const type = b.toString('latin1', p + 4, p + 8);
    const data = b.slice(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bpp = data[9] === 6 ? 4 : 3; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.slice(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const prev = y > 0 ? out.slice((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    const cur = out.slice(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, up = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (f === 1) v = (v + a) & 255;
      else if (f === 2) v = (v + up) & 255;
      else if (f === 3) v = (v + ((a + up) >> 1)) & 255;
      else if (f === 4) {
        const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c)) & 255;
      }
      cur[x] = v;
    }
  }
  return { w, h, bpp, data: out };
}
const img = readPNG('C:/Users/FreakItOut/AppData/Local/Temp/opencode/shots/1._Dialog_im_spiel.png');
const bright = (x, y) => { const o = (y * img.w + x) * img.bpp; return img.data[o] > 140 && img.data[o + 1] > 140 && img.data[o + 2] > 140; };
// Zeile y=380..400, Spalten 40..400
for (let y = 378; y <= 402; y += 2) {
  let s = '';
  for (let x = 40; x < 420; x += 2) s += bright(x, y) ? '#' : (bright(x + 1, y) ? '+' : ' ');
  console.log(String(y).padStart(4) + ' ' + s);
}
