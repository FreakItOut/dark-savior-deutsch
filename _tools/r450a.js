// r450a.js — CD-Cache: welche Sektoren der Kandidaten liegen im State?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const cands = ['PROGRAM.490', 'PROGRAM.491', 'PROGRAM.492', 'PROGRAM.493', 'PROGRAM.494', 'PROGRAM.495', 'PROGRAM.496', 'PROGRAM.505', 'PROGRAM.506', 'PROGRAM.514', 'PROGRAM.515'];
for (const [tag, file] of [['buch1', 'MK-81304_006.yss'], ['buch2', 'MK-81304_007.yss']]) {
  const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/' + file);
  console.log('\n=== ' + tag);
  for (const n of cands) {
    let d;
    try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
    let found = 0, probes = 0;
    for (let k = 0; k < 8; k++) {
      const o = Math.floor((d.length - 2048) * k / 7) & ~1;
      probes++;
      if (ss.indexOf(d.slice(o, o + 2048)) >= 0) found++;
    }
    if (found) console.log('  ' + n + ': ' + found + '/' + probes + ' Sektoren im State');
  }
}
