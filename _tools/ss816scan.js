// ss816scan.js — 8bpp/16bpp-Korrelation, korrekte Basis, alle 61 Screenshots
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
  return { ss, V1VRAM: V1.data + 0x34 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
function corr(a, b) {
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0; const n = a.length;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i]; }
  const da = saa - sa * sa / n, db = sbb - sb * sb / n;
  if (da <= 0 || db <= 0) return 0;
  return (sab - sa * sb / n) / Math.sqrt(da * db);
}
const dir = 'C:/Users/FreakItOut/Pictures/Screenshots/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.bmp'));
const global = [];
for (const f of files) {
  const buf = fs.readFileSync(dir + f);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  const needle = new Array(704).fill(0);
  for (let x = 0; x < 704; x++) {
    let c = 0;
    for (let y = 376; y < 404; y++) {
      const o = off + (h - 1 - y) * bpl + (x * 2) * 3;
      const l = (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
      if (l >= 210) c++; // nur die Kern-Pixel!
    }
    needle[x] = c;
  }
  let ns = 0; for (const v of needle) ns += v;
  if (ns < 150) continue;
  for (const [fmt, stride, bpp] of [['8bpp', 704, 8], ['16bpp', 1408, 16]]) {
    const rows = 14;
    let best = 0, bestBase = 0;
    for (let base = 0; base + rows * stride <= 0x80000; base += 2) {
      const prof = new Array(704).fill(0);
      for (let y = 0; y < rows; y++) {
        const ro = base + y * stride;
        for (let x = 0; x < 704; x++) {
          if (bpp === 8) { const b = A.ss[V + ro + x]; if (b >= 1 && b <= 5) prof[x]++; }
          else {
            const v = A.ss[V + ro + x * 2] | (A.ss[V + ro + x * 2 + 1] << 8);
            if ((v & 0x8000) && ((v >> 10) & 31) >= 24 && ((v >> 5) & 31) >= 24 && (v & 31) >= 24) prof[x]++;
          }
        }
      }
      const r = corr(needle, prof);
      if (r > best) { best = r; bestBase = base; }
    }
    global.push([fmt, f, best, bestBase]);
  }
}
global.sort((a, b) => b[2] - a[2]);
console.log('=== Die Top-12 (8bpp/16bpp, die Kern-Nadel) ===');
for (const [fmt, f, r, b2] of global.slice(0, 12)) console.log(fmt + ' r=' + r.toFixed(3) + ' @0x' + b2.toString(16) + '  ' + f);
