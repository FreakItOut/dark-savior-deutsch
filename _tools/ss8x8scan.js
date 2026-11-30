// ss8x8scan.js — Die 8x8-4bpp-Font-Regionen in 505/506 finden
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

function cellScore(b, o) {
  let ink = 0, tot = 0, edge = 0;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const by = b[o + y * 4 + (x >> 1)] || 0;
    const n = (x & 1) ? (by & 0xF) : (by >> 4);
    tot++;
    if (n >= 1 && n <= 0xE) ink++;
    if ((x === 0 || x === 7) && n >= 1 && n <= 0xE) edge++;
  }
  return { ink: ink / tot, edge };
}
for (const file of ['505', '506']) {
  const B = eu.readFile('D_SAVIOR/PROGRAM.' + file);
  if (!B) continue;
  // Schroffe Bewertung: ein 32-Zellen-Fenster (1024 B), die Zellen 5-70% Ink + wenig Rand
  const scores = [];
  for (let s = 0; s + 1024 <= B.length; s += 64) {
    let good = 0;
    for (let c = 0; c < 32; c++) {
      const r = cellScore(B, s + c * 32);
      if (r.ink >= 0.05 && r.ink <= 0.7 && r.edge <= 4) good++;
    }
    if (good >= 12) scores.push({ s, good });
  }
  scores.sort((a, b) => b.good - a.good);
  console.log('=== ' + file + ': die Top-8 Font-Fenster ===');
  for (const x of scores.slice(0, 8)) console.log('  @' + x.s + ' (0x' + x.s.toString(16) + '): ' + x.good + '/32 Zellen');
}
