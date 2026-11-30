// ssmassscan.js — Alle 61 Screenshots vs das VDP1-VRAM: wo liegt der Text?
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
  return { ss, V1VRAM: V1.data + 0x34 }; // R.110: die korrekte Basis (sizeof(Vdp1) = 0x34)!
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
function corr(a, b) {
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  const n = a.length;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i]; }
  const da = saa - sa * sa / n, db = sbb - sb * sb / n;
  if (da <= 0 || db <= 0) return 0;
  return (sab - sa * sb / n) / Math.sqrt(da * db);
}
const dir = 'C:/Users/FreakItOut/Pictures/Screenshots/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.bmp'));
const rows = 14, width = 704, stride = 352;

// DieVorab-Berechnung: die 4bpp-Ink-Profile JEDE 4. Basis (die Zeilenfenster)
const bases = [];
for (let base = 0; base + rows * stride <= 0x80000; base += 4) bases.push(base);
console.log('Die Fenster: ' + bases.length);

const global = [];
for (const f of files) {
  const buf = fs.readFileSync(dir + f);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  // Die Nadel: das Band y 376-403 -> 14 Fensterzeilen x 2
  const needle = new Array(width).fill(0);
  for (let x = 0; x < width; x++) {
    let c = 0;
    for (let y = 376; y < 404; y++) {
      const o = off + (h - 1 - y) * bpl + (x * 2) * 3;
      const l = (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
      if (l >= 185) c++;
    }
    needle[x] = c;
  }
  let nsum = 0; for (const v of needle) nsum += v;
  if (nsum < 200) continue; // die leeren Baender ueberspringen
  let best = 0, bestBase = 0;
  for (const base of bases) {
    const prof = new Array(width).fill(0);
    for (let y = 0; y < rows; y++) {
      const ro = base + y * stride;
      for (let x = 0; x < width; x++) {
        const b = A.ss[V + ro + (x >> 1)];
        const n = (x & 1) ? (b & 0xF) : (b >> 4);
        if (n >= 1 && n <= 13) prof[x]++;
      }
    }
    const r = corr(needle, prof);
    if (r > best) { best = r; bestBase = base; }
  }
  global.push([f, best, bestBase]);
}
global.sort((a, b) => b[1] - a[1]);
console.log('\n=== Die Top-10 global ===');
for (const [f, r, b2] of global.slice(0, 10)) console.log('r=' + r.toFixed(3) + ' @0x' + b2.toString(16) + '  ' + f);
