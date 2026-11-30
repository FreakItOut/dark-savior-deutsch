// sstextwin.js — Die Text-Fenster: 0 (Kern) UND 1-5 (AA) gemischt, 704 px 4bpp/8bpp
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, V1VRAM: V1.data + 0x32, VRAM: V2.data + 0x124 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Der Scan: die Fenster (die Basis, der Stride, die 14 Zeilen) mit c0 UND c15
function scan(name, base, len, fmt, stride, width) {
  console.log('\n=== ' + name + ' (' + fmt + ', stride ' + stride + ') ===');
  const hits = [];
  for (let b = 0; b + 14 * stride <= len; b += 2) {
    let c0 = 0, cAA = 0;
    for (let y = 0; y < 14; y++) {
      const ro = b + y * stride;
      if (fmt === '4bpp') {
        for (let x = 0; x < width; x++) {
          const by = A.ss[base + ro + (x >> 1)];
          const n = (x & 1) ? (by & 0xF) : (by >> 4);
          if (n === 0) c0++; else if (n <= 5) cAA++;
        }
      } else {
        for (let x = 0; x < width; x++) {
          const by = A.ss[base + ro + x];
          if (by === 0) c0++; else if (by <= 5) cAA++;
        }
      }
    }
    if (c0 >= 60 && c0 <= 500 && cAA >= 40 && cAA <= 500) hits.push([b, c0, cAA]);
  }
  console.log('Die Treffer: ' + hits.length);
  // Die Cluster (die Nachbarn zusammenfassen)
  const cl = [];
  for (const [b, c0, cAA] of hits) {
    if (cl.length && b - cl[cl.length - 1][1] <= 0x100) { cl[cl.length - 1][1] = b; cl[cl.length - 1][2] += c0; }
    else cl.push([b, b, c0]);
  }
  cl.sort((a, b) => (b[2]) - (a[2]));
  for (const [s, e, c] of cl.slice(0, 15)) console.log('  0x' + s.toString(16) + '-0x' + e.toString(16) + ' (c0-Summe ' + c + ')');
}
scan('VDP1-VRAM', A.V1VRAM, 0x80000, '4bpp', 352, 704);
scan('VDP2-VRAM', A.VRAM, 0x80000, '4bpp', 352, 704);
scan('VDP1-VRAM', A.V1VRAM, 0x80000, '8bpp', 704, 704);
scan('VDP2-VRAM', A.VRAM, 0x80000, '8bpp', 704, 704);
