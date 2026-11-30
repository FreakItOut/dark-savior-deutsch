// r466a.js — FR-Aenderungen in PROGRAM.514/515 raeumlich
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
for (const n of ['PROGRAM.514', 'PROGRAM.515']) {
  const a = EU.readFile('D_SAVIOR/' + n), b = FR.readFile('D_SAVIOR/' + n);
  console.log('\n=== ' + n + '  EU ' + a.length + '  FR ' + b.length);
  const runs = [];
  let inRun = false, s = 0;
  for (let p = 0; p < Math.min(a.length, b.length); p++) {
    const d = a[p] !== b[p];
    if (d && !inRun) { inRun = true; s = p; }
    else if (!d && inRun) { inRun = false; runs.push([s, p]); }
  }
  if (inRun) runs.push([s, Math.min(a.length, b.length)]);
  console.log('Laeufe: ' + runs.length);
  for (const [x, y] of runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0])).slice(0, 6)) {
    console.log('  0x' + x.toString(16) + '..0x' + y.toString(16) + '  (' + (y - x) + ' B)');
  }
  // Kopf / Struktur
  let h = '', s2 = '';
  for (let p = 0; p < 32; p++) { h += a[p].toString(16).padStart(2, '0') + ' '; }
  console.log('  Kopf EU: ' + h);
}
