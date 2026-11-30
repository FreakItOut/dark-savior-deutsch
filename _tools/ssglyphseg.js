// ssglyphseg.js — Die Zeilen-Bänder + die Glyphen-Segmentierung der Text-Textur
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const V1 = blocks.find(b => b.tag === 'VDP1');
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const BASE = 0x51400, W = 352, H = 28;
const ink = (x, y) => {
  const b = A.ss[A.V1VRAM + BASE + y * 176 + (x >> 1)];
  const n = (x & 1) ? (b & 0xF) : (b >> 4);
  return n >= 1 && n <= 7;
};

// 1) Das Zeilen-Profil
console.log('=== Das Zeilen-Profil (die Ink-Pixel pro Zeile) ===');
for (let y = 0; y < H; y++) {
  let c = 0;
  for (let x = 0; x < W; x++) if (ink(x, y)) c++;
  console.log('Zeile ' + y + ': ' + '#'.repeat(Math.round(c / 4)) + ' ' + c);
}

// 2) Das Saeulen-Profil (kompakt, 2 px pro Zeichen)
console.log('\n=== Das Saeulen-Profil (2 px pro Zeichen, 0-9) ===');
let line1 = '', line2 = '';
for (let x = 0; x < W; x += 2) {
  let c = 0;
  for (let y = 0; y < H; y++) { if (ink(x, y)) c++; if (ink(x + 1, y)) c++; }
  line1 += c === 0 ? ' ' : (c < 4 ? '.' : c < 8 ? '1' : c < 12 ? '2' : c < 16 ? '3' : '4');
  line2 += x % 20 === 0 ? '|' : ' ';
}
console.log(line2);
console.log(line1);

// 3) Die Glyphen-Segmentierung: die Ink-Saeulen-Runs, getrennt durch >=2 leere Spalten
console.log('\n=== Die Glyphen-Segmentierung (die Runs getrennt durch >=2 leere Spalten) ===');
const runs = [];
let start = -1, gap = 0;
for (let x = 0; x < W; x++) {
  let c = 0;
  for (let y = 0; y < H; y++) if (ink(x, y)) c++;
  if (c > 0) {
    if (start < 0) { start = x; }
    gap = 0;
  } else if (start >= 0) {
    gap++;
    if (gap >= 2) { runs.push([start, x - gap]); start = -1; gap = 0; }
  }
}
if (start >= 0) runs.push([start, W - 1]);
console.log('Die Glyphen: ' + runs.length);
console.log(runs.map(([s, e]) => s + '-' + e + '(' + (e - s + 1) + ')').join(' '));
