// r226b.js — PROGRAM.516/513/505/506/496 Kopf + Strings
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const f of ['516', '513', '505', '506', '496', '500', '501']) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('\n=== PROGRAM.' + f + '  ' + d.length + ' B');
  console.log('  head: ' + [...d.slice(0, 48)].map(x => x.toString(16).padStart(2, '0')).join(' '));
  let s = '', st = 0, n = 0;
  for (let i = 0; i < Math.min(d.length, 200000); i++) {
    const b = d[i];
    if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
    else { if (s.length >= 6) { console.log('  0x' + st.toString(16) + ': ' + JSON.stringify(s)); if (++n >= 12) break; } s = ''; }
  }
}
