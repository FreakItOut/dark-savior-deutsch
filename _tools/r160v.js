// r160v.js — Saubere Wort-Tausch-Dekodierung + Vektortabelle aufloesen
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
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
// Dump speichert jedes 16-Bit-Wort byte-getauscht -> mem32 = bswap16(hi)<<16 | bswap16(lo)
function raw32(base, o) { return ((A.ss[base + o] << 24) | (A.ss[base + o + 1] << 16) | (A.ss[base + o + 2] << 8) | A.ss[base + o + 3]) >>> 0; }
function mem32(base, o) {
  const r = raw32(base, o);
  const bswap16 = x => ((x & 0xFF) << 8) | ((x >> 8) & 0xFF);
  return (((bswap16((r >>> 16) & 0xFFFF) << 16) | bswap16(r & 0xFFFF)) >>> 0);
}
function rd32(addr) {
  if (addr >= 0x06000000 && addr < 0x06100000) return mem32(A.WH, addr - 0x06000000);
  if (addr >= 0x00200000 && addr < 0x00300000) return mem32(A.WL, addr - 0x00200000);
  return null;
}
console.log('=== Probe: Pool-Feld @0xA11F0 (muss 0x06002044 sein) ===');
console.log('  raw=0x' + raw32(A.WL, 0xA11F0).toString(16) + '  mem=0x' + mem32(A.WL, 0xA11F0).toString(16));
console.log('=== Vektortabelle aufloesen ===');
for (const p of [0xA11E0, 0xA11E4, 0xA11E8, 0xA11EC, 0xA11F0, 0xA11F4, 0xA11F8, 0xA11FC]) {
  const v = mem32(A.WL, p);
  const t = rd32(v);
  console.log('  pool 0x' + p.toString(16) + ' -> 0x' + v.toString(16).padStart(8, '0') +
    '  -> 0x' + (t === null ? '?' : t.toString(16).padStart(8, '0')));
}
console.log('=== Tabelle @0x06002000 in WRAM-H (echte Werte) ===');
for (let a = 0x06002000; a < 0x06002080; a += 4) {
  console.log('  0x' + a.toString(16) + ': 0x' + mem32(A.WH, a - 0x06000000).toString(16).padStart(8, '0'));
}
console.log('=== PROGRAM.004: Kopf 0x0-0x40 ===');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
let h = ''; for (let i = 0; i < 0x40; i++) h += p4[i].toString(16).padStart(2, '0') + ' ';
console.log('  ' + h);
console.log('=== PROGRAM.004 @0x11010 und @0x11086 (Thunks?) ===');
const { disasm16 } = require('./sh2dis.js');
for (const s of [0x11010, 0x11086, 0x111E0, 0x111F0]) {
  console.log('  --- 0x' + s.toString(16) + ' ---');
  for (let o = s; o < s + 0x20; o += 2) {
    const w = (p4[o] << 8) | p4[o + 1];
    console.log('    0x' + o.toString(16) + ': ' + w.toString(16).padStart(4, '0') + ' ' + disasm16(w, o, 0));
  }
}
