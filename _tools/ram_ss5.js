// ram_ss5.js — RAM-Zugriff auf den Save-State (16-Bit-geswappt, Basis 0xF0000)
const fs = require('fs');
const sw = fs.readFileSync(__dirname + '/../_work/ss5_othr_swapped.bin');
const BASE = 0x0F0000;
function ram8(a) { const o = (a - BASE) >>> 0; return (o < sw.length) ? sw[o] : -1; }
function ram16(a) { return (ram8(a) << 8) | ram8(a + 1); }
function ram32(a) { return ((ram8(a) << 24) | (ram8(a + 1) << 16) | (ram8(a + 2) << 8) | ram8(a + 3)) >>> 0; }
function dump(a, n) {
  const out = [];
  for (let p = a; p < a + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const b = ram8(p + k); h += (b < 0 ? '??' : b.toString(16).padStart(2, '0')) + ' '; s += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.'; }
    out.push('0x' + p.toString(16) + '  ' + h + ' ' + s);
  }
  return out.join('\n');
}
module.exports = { ram8, ram16, ram32, dump, BASE, size: sw.length };
