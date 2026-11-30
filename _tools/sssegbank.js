// sssegbank.js — Die Font-Bank-Segmentierung: Zeilen-/Spaltenprofile
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408;
const pix = (x, y) => {
  const b = F[BASE + y * 64 + (x >> 1)];
  return (x & 1) ? (b >> 4) : (b & 0xF);
};
const ink = n => (n !== 0xF && n !== 0) ? 1 : 0; // 0xF = bg; 0 = schwarz = Tinte!

// Zeilenprofil: die "schwarzen" (n==0) Pixel pro Zeile
console.log('=== Zeilenprofil (n==0-Tinte pro Zeile, 244 Zeilen) ===');
let bands = [];
let cur = null;
for (let y = 0; y < 244; y++) {
  let c = 0, dark = 0;
  for (let x = 0; x < 128; x++) { const n = pix(x, y); if (n !== 0xF) c++; if (n <= 1) dark++; }
  if (dark > 2) { if (!cur) cur = [y, y]; else cur[1] = y; }
  else if (cur) { bands.push(cur); cur = null; }
}
if (cur) bands.push(cur);
console.log('Die Tinten-Baender: ' + bands.map(b => b[0] + '-' + b[1]).join(', '));

// Spaltenprofil im ersten Band
if (bands.length) {
  const [y0, y1] = bands[0];
  console.log('\n=== Spaltenprofil im Band ' + y0 + '-' + y1 + ' ===');
  let prof = '';
  for (let x = 0; x < 128; x++) {
    let c = 0;
    for (let y = y0; y <= y1; y++) if (pix(x, y) <= 1) c++;
    prof += c === 0 ? '.' : c < 4 ? '1' : c < 8 ? '2' : c < 12 ? '3' : '4';
  }
  console.log(prof);
}
