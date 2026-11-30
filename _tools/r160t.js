// r160t.js — Thunk-Ziele des Script-Loaders aus dem WRAM-L-Dump aufloesen
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = []; let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000, tags: blocks.map(b => b.tag) };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
console.log('Bloecke: ' + A.tags.join(','));
// Dump ist wort-geswappt -> echtes Wort = (b[o]<<8)|b[o+1]  ... pruefen wir beide Lesarten
function u32mem(base, o) {
  // Speicher-Sicht: Dump ist wortgeswappt => Bytes tauschen, dann BE lesen
  const a = A.ss[base + o], b2 = A.ss[base + o + 1], c = A.ss[base + o + 2], d = A.ss[base + o + 3];
  return ((b2 << 24) | (a << 16) | (d << 8) | c) >>> 0;
}
function u32raw(base, o) { return ((A.ss[base + o] << 24) | (A.ss[base + o + 1] << 16) | (A.ss[base + o + 2] << 8) | A.ss[base + o + 3]) >>> 0; }
console.log('=== Pool-Bereich @0xA11E0-0xA1200 (WRAM-L) ===');
for (let o = 0xA11D0; o < 0xA1200; o += 4) {
  console.log('  0x' + o.toString(16) + ': raw=0x' + u32raw(A.WL, o).toString(16).padStart(8, '0') + '  mem=0x' + u32mem(A.WL, o).toString(16).padStart(8, '0'));
}
console.log('=== Kontrolle: Code um 0xA1010 (beide Lesarten) ===');
const { disasm16 } = require('./sh2dis.js');
for (const [nm, rd] of [['mem', (o) => (A.ss[A.WL + o] << 8) | A.ss[A.WL + o + 1]], ['raw', (o) => (A.ss[A.WL + o + 1] << 8) | A.ss[A.WL + o]]]) {
  console.log('--- ' + nm + ' ---');
  for (let o = 0xA1010; o < 0xA1020; o += 2) { const w = rd(o); console.log('  0x' + o.toString(16) + ': ' + w.toString(16).padStart(4, '0') + ' ' + disasm16(w, o, 0)); }
}
