// ssbmpview.js — Der Screenshot-BMP-Parser: das Dialogfenster finden und rendern
const fs = require('fs');
const p = 'C:/Users/FreakItOut/Pictures/Screenshots/60. Dialog im spiel.bmp';
const buf = fs.readFileSync(p);
const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
const bpp = buf.readUInt16LE(28), off = buf.readUInt32LE(10);
console.log('BMP: ' + w + 'x' + h + ', ' + bpp + ' bpp, Pixel-Offset ' + off);
const bpl = Math.floor((w * bpp / 8 + 3) / 4) * 4;
const px = (x, y) => { // y = 0 oben
  const yy = h - 1 - y; // bottom-up
  const o = off + yy * bpl + x * 3;
  return [buf[o + 2], buf[o + 1], buf[o]];
};
const lum = (x, y) => { const [r, g, b] = px(x, y); return (r + g + b) / 3; };

// Die Gesamtansicht 1/8: 176x120
const ch = l => l < 16 ? '.' : l < 48 ? '1' : l < 96 ? '2' : l < 160 ? '3' : l < 210 ? '4' : '#';
console.log('\n=== Die Gesamtansicht (1/8, 176x120) ===');
for (let y = 0; y < 120; y++) {
  let line = '';
  for (let x = 0; x < 176; x++) {
    let s = 0;
    for (let dy = 0; dy < 8; dy++) for (let dx = 0; dx < 8; dx++) s += lum(x * 8 + dx, y * 8 + dy);
    line += ch(s / 64);
  }
  console.log(line);
}
