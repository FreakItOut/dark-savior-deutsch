// r272a.js — 16-Bit-BE-Text in Menue-/Overlay-Dateien (auch ohne Laengenpraefix)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function runs(d, min) {
  const out = [];
  for (const align of [0, 1]) {
    let s = '', st = 0;
    for (let i = align; i + 1 < d.length; i += 2) {
      const hi = d[i], c = d[i + 1];
      if (hi === 0 && ((c >= 32 && c < 127) || c === 10 || c === 13)) { if (!s.length) st = i; s += (c === 10 ? ' ' : c === 13 ? '' : String.fromCharCode(c)); }
      else { if (s.length >= min) out.push([st, s]); s = ''; }
    }
    if (s.length >= min) out.push([st, s]);
  }
  return out.sort((a, b) => b[1].length - a[1].length);
}
for (const [tag, F] of [['EU', EU], ['FR', FR]]) {
  for (const f of ['495', '496', '505', '512', '531', '500', '501', '502', '503', '504']) {
    const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
    const r = runs(d, 8).filter(([, s]) => / [A-Za-z]{2,}/.test(s) && (s.match(/[A-Za-z]/g) || []).length / s.length > 0.75);
    if (r.length) {
      console.log('\n' + tag + ' ' + f + ': ' + r.length);
      for (const [o, s] of r.slice(0, 8)) console.log('  0x' + o.toString(16) + ': ' + JSON.stringify(s.slice(0, 120)));
    }
  }
}
