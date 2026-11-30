// ssbmptext.js — Die hellen Pixel (der weisse Dialogtext) im unteren Bereich des Screenshots
const fs = require('fs');
function lumMap(p) {
  const buf = fs.readFileSync(p);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  return { buf, w, h, off, bpl };
}
const L = lumMap('C:/Users/FreakItOut/Pictures/Screenshots/60. Dialog im spiel.bmp');
const lum = (x, y) => {
  const yy = L.h - 1 - y;
  const o = L.off + yy * L.bpl + x * 3;
  return (L.buf[o + 2] + L.buf[o + 1] + L.buf[o]) / 3;
};

// Die Zeilen 368-640 (der Dialogbereich), 1/4-Skala, nur die hellen Pixel
console.log('=== Die hellen Pixel (>=180) y=368-640, 1/4-Skala (352x68) ===');
for (let y = 368; y < 640; y += 4) {
  let line = '';
  for (let x = 0; x < 1408; x += 4) {
    let b = 0;
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) if (lum(x + dx, y + dy) >= 180) b++;
    line += b === 0 ? ' ' : (b < 4 ? '+' : '#');
  }
  console.log(line);
}
