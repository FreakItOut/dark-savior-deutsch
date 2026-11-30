// ssreadtext2.js — Die Textzeilen 0xD1D00-0xD2E00: 4bpp vs 8bpp vs Diff-Maske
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
  const OTHR = blocks.find(b => b.tag === 'OTHR');
  return { ss, WL: OTHR.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0xD1D00, ROWS = 17;

// 1) Das Nibble-Histogramm
const hist = {};
for (let k = 0; k < ROWS * 0x100; k++) {
  const b = A.ss[A.WL + BASE + k];
  hist[b >> 4] = (hist[b >> 4] || 0) + 1;
  hist[b & 0xF] = (hist[b & 0xF] || 0) + 1;
}
console.log('Das Nibble-Histogramm: ' + Object.entries(hist).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '));

// 2) 4bpp 512 px
function nibCh(n) { return n === 0 ? '#' : n === 1 ? '@' : n === 2 ? '+' : n === 3 ? '%' : n >= 6 && n <= 9 ? '-' : n === 0xf ? ' ' : '?'; }
console.log('\n=== 4bpp, 512 px (0=#, 1=@, 2=+, 3=%, 6-9=-, F=Leer) ===');
for (let r = 0; r < ROWS; r++) {
  let line = '';
  for (let x = 0; x < 512; x++) {
    const b = A.ss[A.WL + BASE + r * 0x100 + (x >> 1)];
    line += nibCh((x & 1) ? (b & 0xF) : (b >> 4));
  }
  console.log(line);
}

// 3) 8bpp 256 px (die dunklen Werte 0-5 = '#', 6-15 = ' ', sonst '?')
console.log('\n=== 8bpp, 256 px (0-5 = #, 6+ = Leer) ===');
for (let r = 0; r < ROWS; r++) {
  let line = '';
  for (let x = 0; x < 256; x++) {
    const b = A.ss[A.WL + BASE + r * 0x100 + x];
    line += b <= 5 ? '#' : (b === 0xf ? '.' : ' ');
  }
  console.log(line);
}

// 4) Die Diff-Maske (4bpp): die geänderten Nibbles = '#'
console.log('\n=== Die Diff-Maske A vs B (4bpp): geaendert = # ===');
for (let r = 0; r < ROWS; r++) {
  let line = '';
  for (let x = 0; x < 512; x++) {
    const o = BASE + r * 0x100 + (x >> 1);
    const bA = A.ss[A.WL + o], bB = B.ss[B.WL + o];
    const nA = (x & 1) ? (bA & 0xF) : (bA >> 4);
    const nB = (x & 1) ? (bB & 0xF) : (bB >> 4);
    line += nA !== nB ? '#' : ' ';
  }
  console.log(line);
}
