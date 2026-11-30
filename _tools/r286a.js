// r286a.js — Umgebung der "Mysterious"-Treffer als Codes ausgeben
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');
for (const hit of [0x2bb50, 0x2bb9a, 0x2bbf8, 0x2bfb8]) {
  console.log('\n=== Treffer 0x' + hit.toString(16));
  const lo = hit - 16, hi = hit + 0x80;
  for (let p = lo; p < hi; p += 32) {
    const row = [];
    for (let k = 0; k < 16; k++) row.push(d.readUInt16BE(p + k * 2).toString(16).padStart(3, '0'));
    console.log('  ' + p.toString(16) + '  ' + row.join(' '));
  }
}
