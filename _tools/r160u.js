// r160u.js — Vektortabelle aufloesen (Thunk-Ziele des Script-Loaders)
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
function mem32(base, o) {
  const a = A.ss[base + o + 1], b = A.ss[base + o], c = A.ss[base + o + 3], d = A.ss[base + o + 2];
  return (((b << 24) | (a << 16) | (d << 8) | c) >>> 0);
}
function mem16(base, o) { return (((A.ss[base + o] << 8) | A.ss[base + o + 1]) >>> 0); }
function rd32(addr) {
  if (addr >= 0x06000000 && addr < 0x06100000) return mem32(A.WH, addr - 0x06000000);
  if (addr >= 0x00200000 && addr < 0x00300000) return mem32(A.WL, addr - 0x00200000);
  return null;
}
const pools = [0xA11E0, 0xA11E4, 0xA11E8, 0xA11EC, 0xA11F0, 0xA11F4, 0xA11F8, 0xA11FC];
console.log('=== Vektortabelle: Pool -> Ziel -> deref ===');
for (const p of pools) {
  const v = mem32(A.WL, p);
  const t = rd32(v);
  console.log('  pool 0x' + p.toString(16) + ' = 0x' + v.toString(16).padStart(8, '0') +
    '   *[0x' + v.toString(16) + '] = ' + (t === null ? '?' : '0x' + t.toString(16).padStart(8, '0')));
}
console.log('=== Vektortabelle @0x06002000-0x06002080 (WRAM-H) ===');
for (let o = 0x06002000; o < 0x06002080; o += 4) {
  const v = mem32(A.WH, o - 0x06000000);
  console.log('  0x' + o.toString(16) + ': 0x' + v.toString(16).padStart(8, '0'));
}
