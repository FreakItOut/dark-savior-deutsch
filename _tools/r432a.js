// r432a.js — Unterschiede der beiden Buch-States genauer ansehen (WRAM-L)
const fs = require('fs');
const a = fs.readFileSync('_work/buch1_wraml.bin');
const b = fs.readFileSync('_work/buch2_wraml.bin');
const regions = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; regions.push([s, p]); }
}
if (inRun) regions.push([s, a.length]);
console.log('Geaenderte Bereiche: ' + regions.length);
const big = regions.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, 10);
for (const [x, y] of big) {
  console.log('\n-- RAM 0x' + (0x200000 + x).toString(16) + '..0x' + (0x200000 + y).toString(16) + '  (' + (y - x) + ' B)');
  for (let p = x; p < Math.min(y, x + 96); p += 16) {
    let h1 = '', h2 = '', sa = '', sb = '';
    for (let k = 0; k < 16; k++) {
      const va = a[p + k], vb = b[p + k];
      h1 += va.toString(16).padStart(2, '0') + ' ';
      h2 += vb.toString(16).padStart(2, '0') + ' ';
      sa += va >= 32 && va < 127 ? String.fromCharCode(va) : '.';
      sb += vb >= 32 && vb < 127 ? String.fromCharCode(vb) : '.';
    }
    console.log('   0x' + (0x200000 + p).toString(16) + '  A ' + h1 + sa);
    console.log('   ' + ' '.repeat(10) + '  B ' + h2 + sb);
  }
}
