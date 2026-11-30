// r398a.js — Original-Screenshot analysieren: Zeichenabstand im Dialog
const fs = require('fs');
const zlib = require('zlib');
function readPNG(file) {
  const b = fs.readFileSync(file);
  let p = 8, w = 0, h = 0, bitDepth = 0, colorType = 0, idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p);
    const type = b.toString('latin1', p + 4, p + 8);
    const data = b.slice(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 4;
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
console.log('Bild: ' + img.w + 'x' + img.h + ' bpp=' + img.bpp);
// Textzeile finden: helle Pixel in der Dialogbox
const isBright = (x, y) => {
  const o = (y * img.w + x) * img.bpp;
  const r = img.data[o], g = img.data[o + 1], b = img.data[o + 2];
  return r > 150 && g > 150 && b > 150;
};
let bestY = 0, bestN = 0;
for (let y = 0; y < img.h; y++) {
  let n = 0;
  for (let x = 0; x < img.w; x++) if (isBright(x, y)) n++;
  if (n > bestN) { bestN = n; bestY = y; }
}
console.log('Hellste Zeile: y=' + bestY + ' (' + bestN + ' helle Pixel)');
// Spaltenprofil im Bereich der Textzeile
const y0 = bestY - 10, y1 = bestY + 10;
const cols = [];
for (let x = 0; x < img.w; x++) {
  let n = 0;
  for (let y = y0; y <= y1; y++) if (isBright(x, y)) n++;
  cols.push(n);
}
// Zeichenblöcke (Spalten mit Inhalt) finden
const runs = [];
let inRun = false, start = 0;
for (let x = 0; x < cols.length; x++) {
  if (cols[x] > 0 && !inRun) { inRun = true; start = x; }
  else if (cols[x] === 0 && inRun) { inRun = false; runs.push([start, x - 1]); }
}
console.log('Segmente: ' + runs.length);
console.log(runs.slice(0, 40).map(([a, b]) => a + '-' + b + '(' + (b - a + 1) + ')').join(' '));
