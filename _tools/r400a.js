// r400a.js — Breitentabelle exakt ausrichten: Offset optimieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
function inkWidth(start, h, code) {
  const o = start + (code - 0x21) * h;
  let minX = 9, maxX = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < 8; x++) {
    const bit = y * 8 + x;
    if ((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
  }
  return maxX < 0 ? 0 : maxX + 1;
}
function scoreTable(fontStart, h, first, last, tableStart) {
  let s = 0;
  for (let c = first; c <= last; c++) {
    s += Math.abs(P4[tableStart + (c - first)] - inkWidth(fontStart, h, c));
  }
  return s;
}
for (const [name, fs0, h, first, last, guess] of [['8x12', 0x15774, 12, 0x21, 0x7e, 0x15bdc], ['8x15', 0x15c3a, 15, 0x21, 0x83, 0x16207]]) {
  let best = null;
  for (let t = guess - 8; t <= guess + 8; t++) {
    const s = scoreTable(fs0, h, first, last, t);
    if (!best || s < best.s) best = { t, s };
  }
  console.log(name + ': bester Tabellenstart 0x' + best.t.toString(16) + '  (Abweichungssumme ' + best.s + ')');
  // Werte zeigen, Vergleich mit Tintenbreite
  const out = [];
  for (let c = first; c <= last; c++) out.push(String.fromCharCode(c) + ':' + P4[best.t + (c - first)] + '/' + inkWidth(fs0, h, c));
  console.log('  ' + out.join(' '));
}
