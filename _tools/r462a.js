// r462a.js — WRAM-H-Unterschiede der beiden Buch-States ansehen (Textquelle?)
const fs = require('fs');
const a = fs.readFileSync('_work/buch1_wramh_sw.bin');
const b = fs.readFileSync('_work/buch2_wramh_sw.bin');
const regs = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; regs.push([s, p]); }
}
if (inRun) regs.push([s, a.length]);
console.log('Bereiche: ' + regs.length);
for (const [x, y] of regs) {
  console.log('\n-- 0x' + (0x06000000 + x).toString(16) + '..0x' + (0x06000000 + y).toString(16) + ' (' + (y - x) + ' B)');
  for (let p = x; p < Math.min(y, x + 64); p += 16) {
    let h1 = '', h2 = '', s1 = '', s2 = '';
    for (let k = 0; k < 16; k++) {
      const va = a[p + k], vb = b[p + k];
      h1 += va.toString(16).padStart(2, '0') + ' ';
      h2 += vb.toString(16).padStart(2, '0') + ' ';
      s1 += va >= 32 && va < 127 ? String.fromCharCode(va) : '.';
      s2 += vb >= 32 && vb < 127 ? String.fromCharCode(vb) : '.';
    }
    console.log('   A ' + h1 + s1);
    console.log('   B ' + h2 + s2);
  }
}
