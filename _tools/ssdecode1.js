// ssdecode1.js — Der Neue-State-Komplettscan: die Register + die Maps + der Screen!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
console.log('Der State: ' + ss.length + ' B');

// Die Block-Kette (das gleiche Format!)
const u32 = o => ss.readUInt32LE(o);
const blocks = [];
let off = 20;
while (off + 12 <= ss.length) {
  const tag = ss.slice(off, off + 4).toString('latin1');
  const ver = u32(off + 4), size = u32(off + 8);
  if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
  blocks.push({ tag, ver, size, data: off + 12 });
  off += 12 + size;
}
console.log('Die Blöcke: ' + blocks.map(b => b.tag + '(0x' + b.size.toString(16) + ')').join(' '));

const VDP2 = blocks.find(b => b.tag === 'VDP2');
const OTHR = blocks.find(b => b.tag === 'OTHR');
const VDP1 = blocks.find(b => b.tag === 'VDP1');
const V2D = VDP2.data, V1D = VDP1.data;
const VRAM = V2D + 0x124, CRAM = VRAM + 0x80000;
const WRAMH = OTHR.data + 0x10000, WRAML = OTHR.data + 0x110000;
console.log('Die VRAM @0x' + VRAM.toString(16) + ', die CRAM @0x' + CRAM.toString(16));
console.log('Die WRAM-H @0x' + WRAMH.toString(16) + ' (=0x06000000), die WRAM-L @0x' + WRAML.toString(16) + ' (=0x00200000)');

// Die VDP2-Register (die kritischen!)
const rd = k => ss[V2D + k] | (ss[V2D + k + 1] << 8);
const r16 = k => ss[V2D + k] | (ss[V2D + k + 1] << 8);
console.log('\n=== Die VDP2-Register: ===');
console.log('  TVMD   = 0x' + rd(0).toString(16));
console.log('  BGON   = 0x' + rd(0x20).toString(16));
console.log('  CHCTLA = 0x' + rd(0x28).toString(16));
console.log('  PNCN0  = 0x' + rd(0x30).toString(16));
console.log('  MPOFN  = 0x' + rd(0x3C).toString(16));
console.log('  MPABN0 = 0x' + rd(0x40).toString(16));
console.log('  MPCDN0 = 0x' + rd(0x42).toString(16));
console.log('  MPABN1 = 0x' + rd(0x44).toString(16));
console.log('  MPABN2 = 0x' + rd(0x48).toString(16));
console.log('  MPABN3 = 0x' + rd(0x4C).toString(16));
console.log('  MPABRA = 0x' + rd(0x50).toString(16));
console.log('  MPABRB = 0x' + rd(0x60).toString(16));
console.log('  SPCTL  = 0x' + rd(0xE0).toString(16));
console.log('  PRINA  = 0x' + rd(0xF8).toString(16));

// Die NBG0/NBG1/NBG2/NBG3-Map-Basen auflösen (die MPABNx: [B = die D8-12][A = die D0-4], die 0x2000-Einheiten)
for (const [name, reg] of [['NBG0', rd(0x40)], ['NBG1', rd(0x44)], ['NBG2', rd(0x48)], ['NBG3', rd(0x4C)]]) {
  const a = (reg & 0x1F), b = ((reg >> 8) & 0x1F);
  console.log('  ' + name + ': die Map A @0x' + (a * 0x2000).toString(16) + ', die Map B @0x' + (b * 0x2000).toString(16));
}

// Der VDP1-FB: die sichtbaren Pixel
const FB = V1D + 0x32 + 0x80000;
let nz = 0;
for (let k = 0; k < 0x40000; k += 2) { const v = ss[FB + k] | (ss[FB + k + 1] << 8); if (v & 0x8000) nz++; }
console.log('\nDer VDP1-FB: ' + nz + ' sichtbare Pixel');

// Die Tilemap-Rohdaten: die NBG0-Map-Zeilen (die 64 breit)
function showMap(base, label) {
  console.log('\n=== ' + label + ' @die VRAM+0x' + base.toString(16) + ' (die ersten 40 Zeilen, die Namen) ===');
  for (let r = 0; r < 40; r++) {
    let h = '', a = '';
    for (let c = 0; c < 64; c++) {
      const v = ss[VRAM + base + (r * 64 + c) * 2] | (ss[VRAM + base + (r * 64 + c) * 2 + 1] << 8);
      const ch = v & 0xFFF;
      h += v.toString(16).padStart(4, '0') + ' ';
      a += (ch >= 0x20 && ch < 0x7F) ? String.fromCharCode(ch) : (ch === 0 ? ' ' : '?');
    }
    if (h.trim().length) console.log('  r' + String(r).padStart(2) + ' ASCII| ' + a.slice(0, 64));
  }
}
showMap((rd(0x40) & 0x1F) * 0x2000, 'Die NBG0-Map A');
showMap((rd(0x44) & 0x1F) * 0x2000, 'Die NBG1-Map A');
