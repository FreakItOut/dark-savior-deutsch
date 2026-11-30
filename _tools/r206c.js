// r206c.js — Dialogfont suchen: 8x8 oder 8x16, mit Punkt bei 0x38 und Buchstaben ab 0x41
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
const rowsOf = (B, off, h) => {
  const r = [];
  for (let y = 0; y < h; y++) r.push(B[off + y] || 0);
  return r;
};
const inkOf = (r) => r.reduce((a, v) => a + (v.toString(2).split('1').length - 1), 0);
// Punkt: Tinte nur in den letzten 3 Zeilen, Gesamt 2..8
function isDot(B, off, h) {
  const r = rowsOf(B, off, h);
  const total = inkOf(r);
  if (total < 2 || total > 8) return false;
  for (let y = 0; y < h - 3; y++) if (r[y] !== 0) return false;
  return true;
}
// Buchstabe: 8..40 Tinte, erste und letzte Zeile leer
function isLetter(B, off, h) {
  const r = rowsOf(B, off, h);
  const total = inkOf(r);
  if (total < 8 || total > 40) return false;
  return r[0] === 0;
}
for (const stride of [8, 16]) {
  for (const f of files) {
    let B;
    try { B = EU.readFile(f.path); } catch (e) { continue; }
    for (let i = 0; i + 0x5b * stride <= B.length; i++) {
      if (!isDot(B, i + 0x38 * stride, stride)) continue;
      let letters = 0;
      for (let c = 0x41; c <= 0x5a; c++) if (isLetter(B, i + c * stride, stride)) letters++;
      if (letters < 24) continue;
      console.log('stride=' + stride + '  ' + f.path + ' @0x' + i.toString(16) + '  Buchstaben ' + letters);
      for (const c of [0x2b, 0x31, 0x36, 0x38, 0x3f, 0x41]) {
        const off = i + c * stride;
        console.log('   0x' + c.toString(16) + ': ' + rowsOf(B, off, stride).map(v => v.toString(16).padStart(2, '0')).join(' '));
      }
      process.exit(0);
    }
  }
}
console.log('kein Treffer');
