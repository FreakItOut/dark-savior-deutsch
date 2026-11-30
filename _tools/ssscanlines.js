// ssscanlines.js — Welcher Screenshot hat die kurze Zeile 1 ("*: Though...." = 13 Zeichen)?
const fs = require('fs');
const dir = 'C:/Users/FreakItOut/Pictures/Screenshots/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.bmp')).sort((a, b) => {
  const na = parseInt(a), nb = parseInt(b);
  return (isNaN(na) ? 999 : na) - (isNaN(nb) ? 999 : nb);
});
console.log('Die Dateien: ' + files.length);
for (const f of files) {
  const buf = fs.readFileSync(dir + f);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  const lum = (x, y) => {
    const o = off + (h - 1 - y) * bpl + x * 3;
    return (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
  };
  // Die 4 Zeilen-Baender: y 376-412, 416-452, 456-492, 496-532 (bei 1408x960)
  const bands = [];
  let empty = 0;
  for (const [y0, y1] of [[376, 412], [416, 452], [456, 492], [496, 532]]) {
    let minX = -1, maxX = -1, cnt = 0;
    for (let y = y0; y < y1; y += 2) for (let x = 0; x < w; x += 2) {
      if (lum(x, y) >= 190) { cnt++; if (minX < 0) minX = x; maxX = x; }
    }
    bands.push(cnt > 10 ? (maxX - minX) : 0);
    if (cnt <= 10) empty++;
  }
  console.log(f.replace('.bmp', '').padEnd(36) + ' Die Zeilenbreiten: ' + bands.map(b => String(b).padStart(4)).join(' ') + (empty === 4 ? '  <= LEER' : ''));
}
