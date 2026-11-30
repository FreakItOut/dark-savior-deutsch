// r243a.js — im RAM nach der Baumtabellen-Adresse 0x2B75DC suchen (Decoder-Zustand)
const fs = require('fs');
const othr = fs.readFileSync('_work/ss5_othr.bin');
function ram8(addr) { const off = (addr - 0x0F0000) >>> 0; if (off + 1 >= othr.length) return -1; return othr[off + (addr & 1 ? 0 : 1)]; }
function ram32(addr) { return ((ram8(addr) << 24) | (ram8(addr + 1) << 16) | (ram8(addr + 2) << 8) | ram8(addr + 3)) >>> 0; }
function dumpRam(addr, n) {
  const out = [];
  for (let p = addr; p < addr + n; p += 16) {
    let hex = '', asc = '';
    for (let k = 0; k < 16; k++) { const b = ram8(p + k); hex += b.toString(16).padStart(2, '0') + ' '; asc += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.'; }
    out.push('0x' + p.toString(16) + '  ' + hex + ' ' + asc);
  }
  return out.join('\n');
}
const targets = [0x2B75DC, 0x2B76E4, 0x2BAFC4];
for (const t of targets) {
  console.log('\n### Suche 0x' + t.toString(16));
  const hits = [];
  for (let a = 0x200000; a < 0x2B0000; a += 2) {
    if (ram32(a) === t) hits.push(a);
  }
  console.log('Treffer: ' + hits.length + '  ' + hits.slice(0, 12).map(a => '0x' + a.toString(16)).join(' '));
  for (const h of hits.slice(0, 3)) {
    console.log('--- Umgebung von 0x' + h.toString(16));
    console.log(dumpRam(h - 0x20, 0x60));
  }
}
