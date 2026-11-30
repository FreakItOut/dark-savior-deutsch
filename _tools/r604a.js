// r604a.js - 80-Zeiger-Tabelle @0x2A9A04 vollstaendig + FR-Diff je Eintrag
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
const BASE = 0x292000;
const T = 0x17a04;
console.log('idx  RAM-Ziel   Datei   u16@Ziel  u16@Ziel+2  DiffEUFR(/Spanne)');
for (let i = 0; i < 80; i++) {
  const p = eu.readUInt32BE(T + i * 4);
  const off = p - BASE;
  const next = i < 79 ? eu.readUInt32BE(T + (i + 1) * 4) : 0;
  const span = next ? next - p : 0;
  let diff = 0;
  if (span > 0 && span < 0x20000) for (let k = 0; k < span; k++) if (eu[off + k] !== fr[off + k]) diff++;
  console.log(
    String(i).padStart(3) + '  0x' + p.toString(16) + '  0x' + off.toString(16).padStart(5) +
    '   ' + eu.readUInt16BE(off).toString(16).padStart(4) +
    '        ' + eu.readUInt16BE(off + 2).toString(16).padStart(4) +
    '     ' + diff + '/' + span
  );
}
