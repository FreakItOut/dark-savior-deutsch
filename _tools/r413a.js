// r413a.js — PROGRAM.495 untersuchen (Kandidat fuer Buchtexte)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
for (const name of ['PROGRAM.495', 'PROGRAM.505', 'PROGRAM.439', 'PROGRAM.325']) {
  const d = EU.readFile('D_SAVIOR/' + name);
  const f = FR.readFile('D_SAVIOR/' + name);
  console.log('\n=== ' + name + '  ' + d.length + ' B');
  // ASCII-Strings >= 6
  const strs = [];
  let cur = '', start = 0;
  for (let p = 0; p < d.length; p++) {
    const b = d[p];
    if (b >= 32 && b < 127) { if (!cur) start = p; cur += String.fromCharCode(b); }
    else { if (cur.length >= 6) strs.push([start, cur]); cur = ''; }
  }
  console.log('  ASCII-Strings >=6: ' + strs.length);
  for (const [p, s] of strs.slice(0, 12)) console.log('    0x' + p.toString(16) + '  ' + JSON.stringify(s.slice(0, 70)));
  // FR-Unterschiede
  let n = 0, first = -1, last = -1;
  for (let p = 0; p < Math.min(d.length, f.length); p++) if (d[p] !== f[p]) { n++; if (first < 0) first = p; last = p; }
  console.log('  FR-Aenderungen: ' + n + ' B  (0x' + first.toString(16) + '..0x' + last.toString(16) + ')');
}
