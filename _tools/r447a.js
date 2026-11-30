// r447a.js — Wo ist Code in WRAM-L/H? (Byte-Reihenfolge bestimmen)
const fs = require('fs');
for (const f of ['buch2_wraml.bin', 'buch2_wraml_sw.bin', 'buch2_wramh.bin', 'buch2_wramh_sw.bin']) {
  const b = fs.readFileSync('_work/' + f);
  console.log('\n== ' + f + '  ' + b.length + ' B');
  for (let base = 0; base < b.length; base += 0x20000) {
    const end = Math.min(base + 0x20000, b.length);
    let d = 0, e = 0, nop = 0, tot = 0;
    for (let p = base; p + 1 < end; p += 2) {
      const w = b.readUInt16BE(p);
      tot++;
      if ((w & 0xF000) === 0xD000) d++;
      if ((w & 0xF000) === 0xE000) e++;
      if (w === 0x0009) nop++;
    }
    console.log('  0x' + base.toString(16) + ': D=' + (100 * d / tot).toFixed(1) + '%  E=' + (100 * e / tot).toFixed(1) + '%  NOP=' + (100 * nop / tot).toFixed(2) + '%');
  }
}
