// r235a.js — JP PROGRAM.514/515: Shift-JIS-Textbereiche finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));

function isSJIS(d, i) {
  const a = d[i], b = d[i + 1];
  return (a >= 0x81 && a <= 0x9f) && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc)) ||
         (a >= 0xe0 && a <= 0xea) && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc));
}
for (const f of ['514', '515']) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('\n===== JP PROGRAM.' + f + '  ' + d.length + ' B');
  console.log('  head: ' + [...d.slice(0, 64)].map(x => x.toString(16).padStart(2, '0')).join(' '));
  const regions = [];
  let s = -1;
  for (let i = 0; i + 1 < d.length; i++) {
    if (isSJIS(d, i)) { if (s < 0) s = i; i++; }
    else if (s >= 0) { if (i - s >= 8) regions.push([s, i]); s = -1; }
  }
  if (s >= 0) regions.push([s, d.length]);
  console.log('  Shift-JIS-Bereiche: ' + regions.length);
  for (const [a, b] of regions.slice(0, 8)) {
    console.log('  0x' + a.toString(16) + '..0x' + b.toString(16) + ' (' + (b - a) + ' B)');
    console.log('    ' + [...d.slice(a, Math.min(a + 40, b))].map(x => x.toString(16).padStart(2, '0')).join(' '));
  }
}
