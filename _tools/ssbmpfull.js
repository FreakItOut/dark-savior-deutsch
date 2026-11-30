// ssbmpfull.js — Die Dialogzeile 1 bei 1:1: lesbar machen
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
// Die Zeile 1: y 376-412, x 56-616 (1:1)
console.log('=== Die Zeile 1 bei 1:1 (y=376..411, x=56..615) ===');
for (let y = 376; y < 412; y++) {
  let line = '';
  for (let x = 56; x < 616; x++) {
    const l = lum(x, y);
    line += l >= 200 ? '#' : l >= 120 ? '+' : l >= 60 ? '-' : ' ';
  }
  console.log(line);
}
