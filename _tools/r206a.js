// r206a.js — alle Kopien der 8x16-Schrift finden und Codepage pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
// 'A'-Bitmap aus der 0BOOT-Schrift
const A = Buffer.from([0x00,0x18,0x24,0x42,0x42,0x42,0x42,0x7E,0x42,0x42,0x42,0x42,0x42,0x42,0x00,0x00]);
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
let hits = 0;
for (const f of files) {
  let B;
  try { B = EU.readFile(f.path); } catch (e) { continue; }
  for (let i = 0; i + 16 <= B.length; i++) {
    if (B[i] !== 0x00 || B[i + 1] !== 0x18) continue;
    let ok = true;
    for (let k = 0; k < 16; k++) if (B[i + k] !== A[k]) { ok = false; break; }
    if (!ok) continue;
    // Kandidat: ist Glyph bei Index 0x38 ein Punkt? (relativ zu A @ 0x41)
    const dotOff = i - 9 * 16;
    let dotInk = 0, dotRows = [];
    if (dotOff >= 0 && dotOff + 16 <= B.length) {
      for (let y = 0; y < 16; y++) { const v = B[dotOff + y]; dotRows.push(v); for (let b = 0; b < 8; b++) if ((v >> b) & 1) dotInk++; }
    }
    console.log(f.path + ' @0x' + i.toString(16) + '  Punkt@0x' + dotOff.toString(16) + ' ink=' + dotInk + '  ' + Buffer.from(dotRows).toString('hex'));
    hits++;
    if (hits > 40) process.exit(0);
  }
}
console.log('Treffer: ' + hits);
