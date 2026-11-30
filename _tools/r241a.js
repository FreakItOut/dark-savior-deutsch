// r241a.js — RAM aus dem Save State lesen (16-Bit-geswappt) und Item-Tabelle ansehen
const fs = require('fs');
const othr = fs.readFileSync('_work/ss5_othr.bin');   // roh (geswappt)
const SWAP = true;
function ramByte(addr) {
  const off = (addr - 0x0F0000) >>> 0;
  if (off + 1 >= othr.length) return -1;
  // 16-Bit-Swap rueckgaengig: RAM-Byte 0 liegt in Datei an off+1
  return othr[off + 1 - ((addr & 1) ? 1 : 0) + 0] === undefined ? -1 : othr[off + (addr & 1 ? 0 : 1)];
}
function ram8(addr) { const off = (addr - 0x0F0000) >>> 0; return othr[off + (addr & 1 ? 0 : 1)]; }
function ram16(addr) { return (ram8(addr) << 8) | ram8(addr + 1); }
function ram32(addr) { return ((ram8(addr) << 24) | (ram8(addr + 1) << 16) | (ram8(addr + 2) << 8) | ram8(addr + 3)) >>> 0; }
function dumpRam(addr, n) {
  const lines = [];
  for (let p = addr; p < addr + n; p += 16) {
    let hex = '', asc = '';
    for (let k = 0; k < 16; k++) {
      const b = ram8(p + k);
      hex += b.toString(16).padStart(2, '0') + ' ';
      asc += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    lines.push('0x' + p.toString(16) + '  ' + hex + ' ' + asc);
  }
  return lines.join('\n');
}
console.log('=== RAM 0x2FB008 (Item-Namen-Tabelle?)');
console.log(dumpRam(0x2FB008, 0xC0));
console.log('=== als u32-Pointer:');
for (let i = 0; i < 20; i++) {
  const a = 0x2FB008 + i * 4;
  const v = ram32(a);
  console.log('  [0x' + a.toString(16) + '] = 0x' + v.toString(16));
}
