// r419a.js — Entropieprofil von PROGRAM.496 (wo ist Code, wo Daten?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
console.log('Groesse: 0x' + d.length.toString(16));
for (let base = 0; base < d.length; base += 0x4000) {
  const end = Math.min(base + 0x4000, d.length);
  const cnt = new Array(256).fill(0);
  for (let p = base; p < end; p++) cnt[d[p]]++;
  let H = 0;
  for (const c of cnt) if (c) { const pr = c / (end - base); H -= pr * Math.log2(pr); }
  // Nullanteil
  let z = 0;
  for (let p = base; p < end; p++) if (d[p] === 0) z++;
  console.log('  0x' + base.toString(16) + '  H=' + H.toFixed(2) + '  Null=' + (100 * z / (end - base)).toFixed(1) + '%');
}
