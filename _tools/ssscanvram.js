// ssscanvram.js — Der Screenshot-Text als Suchmaske ueber das GESAMTE VDP1-VRAM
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
const V = A.V1VRAM;

// 1) Die Suchmaske: Screenshot 60, die Zeile 1 (die y 376-404, x 0-1408 -> 704 Spalten)
const buf = fs.readFileSync('C:/Users/FreakItOut/Pictures/Screenshots/60. Dialog im spiel.bmp');
const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
const off = buf.readUInt32LE(10);
const bpl = Math.floor((w * 3 + 3) / 4) * 4;
const needle = new Array(704).fill(0);
for (let x = 0; x < 704; x++) {
  let c = 0;
  for (let y = 376; y < 404; y++) {
    const o = off + (h - 1 - y) * bpl + (x * 2) * 3;
    const l = (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
    if (l >= 185) c++;
  }
  needle[x] = c;
}

// 2) Die Korrelations-Funktion
function corr(a, b) {
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  const n = a.length;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i]; }
  const da = saa - sa * sa / n, db = sbb - sb * sb / n;
  if (da <= 0 || db <= 0) return 0;
  return (sab - sa * sb / n) / Math.sqrt(da * db);
}

// 3) Der Scan: 4bpp (stride 352) und 8bpp (stride 704), 14 Zeilen, alle Offsets
console.log('=== Der Scan: die Screenshot-Zeile 1 im VDP1-VRAM (die Top-12 je Format) ===');
for (const [fmt, stride, width] of [['4bpp', 352, 704], ['8bpp', 704, 704]]) {
  const results = [];
  const rows = 14;
  for (let base = 0; base + rows * stride <= 0x80000; base += 2) {
    const prof = new Array(width).fill(0);
    for (let y = 0; y < rows; y++) {
      const ro = base + y * stride;
      if (fmt === '4bpp') {
        for (let x = 0; x < width; x++) {
          const b = A.ss[V + ro + (x >> 1)];
          const n = (x & 1) ? (b & 0xF) : (b >> 4);
          if (n >= 1 && n <= 13) prof[x]++;
        }
      } else {
        for (let x = 0; x < width; x++) {
          const b = A.ss[V + ro + x];
          if (b >= 1 && b <= 13) prof[x]++;
        }
      }
    }
    const r = corr(needle, prof);
    results.push([base, r]);
  }
  results.sort((a, b) => b[1] - a[1]);
  console.log('\n-- ' + fmt + ' (stride ' + stride + ') --');
  for (const [b2, r] of results.slice(0, 12)) console.log('  0x' + b2.toString(16) + ': r=' + r.toFixed(3));
}
