// r192b.js — Diff-Analyse: was aendert der FR-Patch in 0BOOT.BIN und PROGRAM.008?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function diffReport(name) {
  const a = EU.readFile(name), b = FR.readFile(name);
  const n = Math.min(a.length, b.length);
  const ranges = [];
  let s = -1, p = -1, cnt = 0;
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) {
      cnt++;
      if (s < 0) { s = i; }
      else if (i !== p + 1) { ranges.push([s, p]); s = i; }
      p = i;
    }
  }
  if (s >= 0) ranges.push([s, p]);
  console.log('=== ' + name + '  EU=' + a.length + ' FR=' + b.length + '  diffBytes=' + cnt + '  Bereiche=' + ranges.length);
  for (const [x, y] of ranges.slice(0, 25)) {
    console.log('   0x' + x.toString(16) + '-0x' + y.toString(16) + '  (' + (y - x + 1) + ' B)');
    console.log('      EU ' + a.slice(x, Math.min(y + 1, x + 48)).toString('hex'));
    console.log('      FR ' + b.slice(x, Math.min(y + 1, x + 48)).toString('hex'));
  }
  if (ranges.length > 25) console.log('   ... ' + (ranges.length - 25) + ' weitere Bereiche');
}
diffReport('D_SAVIOR/PROGRAM.008');
diffReport('0BOOT.BIN');
