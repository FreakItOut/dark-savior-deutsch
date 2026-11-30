// r774a.js — Alle Dateien: 8x16/8x12-1bpp-ASCII-Fonts ohne '\'-Annahme finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const track = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
const F = makeFsm(track);
const files = [];
(function walk(lba, prefix) {
  for (const e of F.readDir(lba)) {
    if (e.name === '.' || e.name === '..') continue;
    if (e.dir) walk(e.extent, prefix + e.name + '/');
    else files.push({ path: prefix + e.name, extent: e.extent, size: e.size });
  }
})(20, '');
function ink(d, o, G) { let n = 0; for (let i = 0; i < G; i++) { let b = d[o + i]; while (b) { n += b & 1; b >>= 1; } } return n; }
for (const G of [16, 12, 15]) {
  console.log('=== Zellgroesse ' + G);
  for (const f of files) {
    if (f.size < 0x2000) continue;
    if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > track.length) continue;
    const d = F.payload(f.extent, Math.ceil(f.size / 2048)).slice(0, f.size);
    for (let base = 0; base + G * 0x5F < d.length; base++) {
      if (ink(d, base, G) !== 0) continue;              // Space leer
      const i21 = ink(d, base + G, G);
      if (i21 < 4 || i21 > 40) continue;                 // '!'
      let ok = true, minI = 999, maxI = 0;
      for (let c = 0x41; c <= 0x5a; c++) {
        const n = ink(d, base + (c - 0x20) * G, G);
        if (n < 6 || n > 70) { ok = false; break; }
        minI = Math.min(minI, n); maxI = Math.max(maxI, n);
      }
      if (!ok) continue;
      // Ziffern 0x30..0x39 vorhanden
      let digits = true;
      for (let c = 0x30; c <= 0x39; c++) { const n = ink(d, base + (c - 0x20) * G, G); if (n < 5 || n > 70) { digits = false; break; } }
      if (!digits) continue;
      console.log(f.path + ' base=0x' + base.toString(16) + '  !=' + i21 + '  A..Z ' + minI + '..' + maxI);
    }
  }
}
