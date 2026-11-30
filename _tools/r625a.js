// r625a.js - ASCII-Runs (>=6) im gesamten PROGRAM.004 (EU und FR)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
function scan(d, tag) {
  const out = [];
  let s = -1;
  for (let i = 0; i <= d.length; i++) {
    const c = i < d.length ? d[i] : 0;
    const ok = c >= 0x20 && c < 0x7f;
    if (ok) { if (s < 0) s = i; }
    else { if (s >= 0 && i - s >= 6) out.push([s, d.toString('latin1', s, i)]); s = -1; }
  }
  console.log('\n=== ' + tag + ': ' + out.length + ' ASCII-Runs >=6 ===');
  for (const [o, t] of out) console.log('  0x' + o.toString(16).padStart(5) + '  ' + JSON.stringify(t));
}
scan(eu, 'EU');
scan(fr, 'FR');
