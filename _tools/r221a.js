// r221a.js — kleine Programmdateien nach Strings/Tabellen absuchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function show(name) {
  const d = F.readFile('D_SAVIOR/' + name);
  console.log('\n===== ' + name + '  ' + d.length + ' B');
  console.log('  head: ' + [...d.slice(0, 32)].map(b => b.toString(16).padStart(2, '0')).join(' '));
  let s = '', st = 0, n = 0;
  for (let i = 0; i < d.length; i++) {
    const b = d[i];
    if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
    else { if (s.length >= 4) { console.log('  0x' + st.toString(16) + ': ' + JSON.stringify(s)); if (++n > 60) { console.log('  ...'); break; } } s = ''; }
  }
}
for (const n of ['PROGRAM.510', 'PROGRAM.511', 'PROGRAM.514', 'PROGRAM.515', 'PROGRAM.518', 'PROGRAM.519', 'PROGRAM.520', 'PROGRAM.521', 'PROGRAM.522', 'PROGRAM.523', 'PROGRAM.524', 'PROGRAM.525', 'PROGRAM.526', 'PROGRAM.527', 'PROGRAM.528', 'PROGRAM.529', 'PROGRAM.530', 'PROGRAM.532', 'PROGRAM.533', 'PROGRAM.534', 'PROGRAM.535']) show(n);
