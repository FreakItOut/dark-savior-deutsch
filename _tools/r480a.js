// r480a.js — 0BOOT: EU vs FR, geaenderte Bereiche mit ASCII zeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = fs.readFileSync('_work/0BOOT_eu.bin');
const b = FR.readFile('0BOOT.BIN');
console.log('EU ' + a.length + '  FR ' + b.length);
const runs = [];
let inRun = false, s = 0;
for (let p = 0; p < Math.min(a.length, b.length); p++) {
  const d = a[p] !== b[p];
  if (d && !inRun) { inRun = true; s = p; }
  else if (!d && inRun) { inRun = false; runs.push([s, p]); }
}
if (inRun) runs.push([s, a.length]);
console.log('FR-Laeufe: ' + runs.length + '  Gesamt: ' + runs.reduce((x, r) => x + (r[1] - r[0]), 0));
for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 8)) {
  console.log('\n0x' + x.toString(16) + '..0x' + y.toString(16) + ' (' + (y - x) + ')');
  for (let p = x; p < Math.min(y, x + 64); p += 16) {
    let sa = '', sb = '';
    for (let k = 0; k < 16; k++) {
      sa += a[p + k] >= 32 && a[p + k] < 127 ? String.fromCharCode(a[p + k]) : '.';
      sb += b[p + k] >= 32 && b[p + k] < 127 ? String.fromCharCode(b[p + k]) : '.';
    }
    console.log('   EU ' + sa + '\n   FR ' + sb);
  }
}
