// ssfindfont056.js — Die Font in 056: Tiles mit 4/5-Strichen (die Letter-Ink!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');

function tile45(o) {
  let c4 = 0, c5 = 0, c0 = 0;
  for (let k = 0; k < 32; k++) {
    const b = F[o + k] || 0;
    for (const n of [b >> 4, b & 0xF]) { if (n === 4) c4++; if (n === 5) c5++; if (n === 0) c0++; }
  }
  return { c4, c5, c0 };
}
const windows = [];
for (let s = 0; s + 32 * 32 <= F.length; s += 32) {
  let good = 0;
  for (let c = 0; c < 32; c++) {
    const t = tile45(s + c * 32);
    const ink = t.c4 + t.c5;
    if (ink >= 6 && ink <= 40) good++;
  }
  if (good >= 26) windows.push({ s, good });
}
console.log('Die 4/5-Font-Fenster: ' + windows.length);
for (const w of windows.slice(0, 20)) console.log('@' + w.s + ' (0x' + w.s.toString(16) + '): ' + w.good + '/32');
