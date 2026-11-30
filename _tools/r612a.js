// r612a.js - Diff-Verteilung INNERHALB der geaenderten Datensaetze (Positionsmuster)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
const recs = { 71: [0x1cefc, 1400], 75: [0x1d9be, 1709], 76: [0x1e06e, 1090], 79: [0x1ef00, 1274], 80: [0x1f3fc, 3032], 81: [0x1ffd6, 2219] };
for (const [id, [off, len]] of Object.entries(recs)) {
  // Aenderungsmaske in 64-Byte-Bloecken
  let line = '';
  for (let b = 0; b < len; b += 64) {
    let n = 0;
    for (let k = b; k < Math.min(b + 64, len); k++) if (eu[off + 2 + k] !== fr[off + 2 + k]) n++;
    line += n === 0 ? '.' : n < 8 ? ':' : n < 32 ? '+' : n < 56 ? '*' : '#';
  }
  console.log('[' + id + '] len=' + len + '  ' + line);
  console.log('     Block = 64 B; . =0  :=<8  +=<32  *=<56  #=>=56 geaendert');
}
