// ssreadtext3.js — Der VDP2-VRAM-Cache 0x65300+: Histogramm + Ink-Density-Grids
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
  const VDP2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, VRAM: VDP2.data + 0x124 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0x65300, NT = 272; // 272 Tiles à 32 B

// 1) Das Histogramm (State A)
const hist = {};
for (let k = 0; k < NT * 32; k++) {
  const b = A.ss[A.VRAM + BASE + k];
  hist[b >> 4] = (hist[b >> 4] || 0) + 1;
  hist[b & 0xF] = (hist[b & 0xF] || 0) + 1;
}
console.log('Das Histogramm (A): ' + Object.entries(hist).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '));

// 2) Die Ink-Dichte pro Tile (die 0-Nibbles + die 1-2-Anteile)
const ink0 = [], ink12 = [];
for (let t = 0; t < NT; t++) {
  let c0 = 0, c12 = 0;
  for (let k = 0; k < 32; k++) {
    const b = A.ss[A.VRAM + BASE + t * 32 + k];
    for (const n of [b >> 4, b & 0xF]) { if (n === 0) c0++; if (n === 1 || n === 2) c12++; }
  }
  ink0.push(c0); ink12.push(c12);
}
const dig = c => c === 0 ? '.' : c < 4 ? '1' : c < 10 ? '2' : c < 20 ? '3' : c < 35 ? '4' : c < 50 ? '5' : '6';

console.log('\n=== Hypothese (a) row-major: Tile t -> (Spalte=t%45, Zeile=t/45) [Ink0] ===');
for (let row = 0; row < 7; row++) {
  let line = '';
  for (let col = 0; col < 45; col++) {
    const t = row * 45 + col;
    line += t < NT ? dig(ink0[t]) : ' ';
  }
  console.log(line);
}
console.log('\n=== Hypothese (b) column-strips: Tile t -> (Spalte=t/6, Zeile=t%6) [Ink0] ===');
for (let row = 0; row < 6; row++) {
  let line = '';
  for (let col = 0; col < 46; col++) {
    const t = col * 6 + row;
    line += t < NT ? dig(ink0[t]) : ' ';
  }
  console.log(line);
}
console.log('\n=== Hypothese (b) mit Ink1+2 (das Dither-Muster zur Orientierung) ===');
for (let row = 0; row < 6; row++) {
  let line = '';
  for (let col = 0; col < 46; col++) {
    const t = col * 6 + row;
    line += t < NT ? dig(ink12[t]) : ' ';
  }
  console.log(line);
}
console.log('\n=== Hypothese (a) mit Ink1+2 ===');
for (let row = 0; row < 7; row++) {
  let line = '';
  for (let col = 0; col < 45; col++) {
    const t = row * 45 + col;
    line += t < NT ? dig(ink12[t]) : ' ';
  }
  console.log(line);
}
