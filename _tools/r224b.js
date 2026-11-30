// r224b.js — FR-Diffs in Stage-Dateien ansehen (Text oder Font?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
for (const f of ['008', '011', '495']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + f);
  const regs = [];
  let s = -1;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) { if (s < 0) s = i; }
    else if (s >= 0) { if (i - s >= 8) regs.push([s, i]); s = -1; }
  }
  if (s >= 0) regs.push([s, Math.min(a.length, b.length)]);
  console.log('\n===== PROGRAM.' + f + '  Diff-Regionen: ' + regs.length);
  for (const [s0, e0] of regs.slice(0, 6)) {
    console.log('--- 0x' + s0.toString(16) + '..0x' + e0.toString(16) + ' (' + (e0 - s0) + ' B)');
    const lo = Math.max(0, s0 - 32), hi = Math.min(a.length, s0 + 96);
    for (let p = lo; p < hi; p += 16) {
      const ra = [...a.slice(p, p + 16)].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join('');
      const rb = [...b.slice(p, p + 16)].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join('');
      const ma = [...a.slice(p, p + 16)].map(x => x.toString(16).padStart(2, '0')).join(' ');
      const mb = [...b.slice(p, p + 16)].map(x => x.toString(16).padStart(2, '0')).join(' ');
      console.log('  EU ' + ma + '  ' + ra);
      console.log('  FR ' + mb + '  ' + rb);
      console.log('');
    }
  }
}
