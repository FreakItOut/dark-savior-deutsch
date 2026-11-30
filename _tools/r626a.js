// r626a.js - Reine Buchstaben-Runs (>=4) in EU und FR PROGRAM.004
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
const re = /[A-Za-z]{4,}/g;
function scan(d, tag) {
  const s = d.toString('latin1');
  const hits = [];
  let m;
  while ((m = re.exec(s))) hits.push([m.index, m[0]]);
  console.log('\n=== ' + tag + ': ' + hits.length + ' Buchstaben-Runs ===');
  for (const [o, t] of hits) console.log('  0x' + o.toString(16).padStart(5) + '  ' + t);
}
scan(eu, 'EU');
scan(fr, 'FR');
