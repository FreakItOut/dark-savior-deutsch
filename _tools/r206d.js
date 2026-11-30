// r206d.js — kleine Symbol->ASCII-Zuordnungstabelle suchen (nur Satzzeichen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function listDir(lba, prefix) {
  const out = [];
  for (const e of EU.readDir(lba)) {
    if (!e.name || e.name === '.' || e.name === '..') continue;
    if (e.name.charCodeAt(0) === 0) continue;
    if (e.dir) out.push(...listDir(e.extent, prefix + e.name + '/'));
    else out.push({ path: prefix + e.name, size: e.size });
  }
  return out;
}
const files = listDir(20, '');
let found = 0;
for (const f of files) {
  let B;
  try { B = EU.readFile(f.path); } catch (e) { continue; }
  for (let i = 0; i + 0x3a <= B.length; i++) {
    if (B[i + 0x2b] !== 0x21) continue;
    if (B[i + 0x31] !== 0x27) continue;
    if (B[i + 0x36] !== 0x2c) continue;
    if (B[i + 0x38] !== 0x2e) continue;
    console.log(f.path + ' @0x' + i.toString(16));
    const row = [];
    for (let c = 0; c < 0x40; c++) row.push(B[i + c].toString(16).padStart(2, '0'));
    console.log('   ' + row.join(' '));
    found++;
    if (found >= 8) process.exit(0);
  }
}
console.log('Treffer: ' + found);
