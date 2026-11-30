// r206b.js — 256-Byte-Zuordnungstabelle Symbol -> Fontindex suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
// Erwartete Zuordnungen (aus dem Spieltext abgeleitet)
const expect = { 0x20: 0x20, 0x2b: 0x21, 0x31: 0x27, 0x36: 0x2c, 0x38: 0x2e, 0x3f: 0x3f };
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
  for (let i = 0; i + 256 <= B.length; i++) {
    let ok = true;
    for (const [s, t] of Object.entries(expect)) if (B[i + Number(s)] !== t) { ok = false; break; }
    if (!ok) continue;
    // Buchstaben muessen identisch sein
    let letters = true;
    for (let c = 0x41; c <= 0x5a; c++) if (B[i + c] !== c) { letters = false; break; }
    for (let c = 0x61; c <= 0x7a; c++) if (B[i + c] !== c) { letters = false; break; }
    if (!letters) continue;
    console.log(f.path + ' @0x' + i.toString(16));
    const row = [];
    for (let c = 0; c < 256; c++) row.push(B[i + c].toString(16).padStart(2, '0'));
    console.log('   ' + row.slice(0, 64).join(' '));
    console.log('   ' + row.slice(64, 128).join(' '));
    console.log('   ' + row.slice(128, 192).join(' '));
    console.log('   ' + row.slice(192, 256).join(' '));
    found++;
    if (found >= 6) process.exit(0);
  }
}
console.log('Treffer: ' + found);
