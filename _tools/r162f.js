// r162f.js — Wo liegen die 17-Byte-periodischen Nullbytes?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function find(f, label) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('=========== PROGRAM.' + f + ' (' + b.length + ' B) ===========');
  for (const P of [2, 4, 6, 8, 10, 12, 16, 18, 20, 24]) {
    // Kandidaten: Position i, an der a[i], a[i+N], a[i+2N] alle 0 sind
    let runs = [], cur = null;
    for (let i = P; i + 3 * 17 < b.length; i++) {
      if (b[i] === 0 && b[i + 17] === 0 && b[i + 34] === 0) {
        if (!cur) cur = { s: i, e: i };
        else cur.e = i;
      } else if (cur) { runs.push(cur); cur = null; }
    }
    if (cur) runs.push(cur);
    const total = runs.reduce((a, r) => a + (r.e - r.s + 1), 0);
    if (total > 20) console.log('  17er-Kette ab Phase +' + P + ': ' + runs.length + ' Laeufe, ' + total + ' Positionen; Bereiche: ' + runs.slice(0, 8).map(r => '0x' + r.s.toString(16) + '-0x' + r.e.toString(16)).join(' '));
  }
}
find('514', '514');
find('515', '515');
find('507', '507');
