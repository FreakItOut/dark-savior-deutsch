// ssfontscan4.js — Die Font-Bloecke in 056 finden: das Band-Muster-Scoring
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const pix = (base, x, y) => { const b = F[base + y * 64 + (x >> 1)] || 0; return (x & 1) ? (b >> 4) : (b & 0xF); };

function score(base) {
  // Die Band-Erkennung: Dunkeltinte (n<=1) pro Zeile, Baender zaehlen
  const rows = [];
  for (let y = 0; y < 244; y++) {
    let d = 0;
    for (let x = 0; x < 128; x++) if (pix(base, x, y) <= 1) d++;
    rows.push(d);
  }
  let bands = 0, inB = false, bandRows = 0;
  for (const d of rows) {
    if (d > 3) { if (!inB) { bands++; inB = true; } bandRows++; }
    else inB = false;
  }
  return { bands, bandRows };
}
const results = [];
for (let s = 0; s + 244 * 64 <= F.length; s += 2048) {
  const r = score(s);
  if (r.bands >= 3) results.push({ s, ...r });
}
results.sort((a, b) => (b.bands * 100 + b.bandRows) - (a.bands * 100 + a.bandRows));
console.log('Die Band-Kandidaten: ' + results.length);
for (const r of results.slice(0, 12)) console.log('@' + r.s + ' (0x' + r.s.toString(16) + '): bands=' + r.bands + ' rows=' + r.bandRows);
