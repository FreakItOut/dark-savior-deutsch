// ssreadtext.js — DAS STAGING-BITMAP: WRAM-L 0xD1A00+, Stride 0x100, 512 px 4bpp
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
  return { ss, WL: OTHR.data + 0x110000, WH: OTHR.data + 0x10000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

// 1) Die Line-Table @0xB8190 (beide States)
console.log('=== Die Line-Table @WRAM-L 0xB8180 (u32-LE, A | B) ===');
for (let o = 0xB8180; o < 0xB81C0; o += 4) {
  const a = A.ss.readUInt32LE(A.WL + o), b = B.ss.readUInt32LE(B.WL + o);
  console.log('0x' + o.toString(16) + ': ' + a.toString().padStart(10) + ' | ' + b.toString().padStart(10) + (a === b ? '' : '  <<'));
}

// 2) Der Render: 512 px 4bpp, die Zeilen 0xD1A00..0xD3700
function nibCh(n) {
  if (n === 0) return '#';
  if (n === 1) return '@';
  if (n === 2) return '+';
  if (n === 3) return '%';
  if (n === 4) return '=';
  if (n === 5) return '-';
  if (n === 0xf) return ' ';
  return '?';
}
function render(W, ss, label, base, rows) {
  console.log('\n=== Der Render ' + label + ': 512 px x ' + rows + ' @0x' + base.toString(16) + ' ===');
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let x = 0; x < 512; x++) {
      const b = ss[W + base + r * 0x100 + (x >> 1)];
      const n = (x & 1) ? (b & 0xF) : (b >> 4);
      line += nibCh(n);
    }
    console.log(line);
  }
}
render(A.WL, A.ss, 'A (Seite 1 = der Klartext!)', 0xD1A00, 28);
