// inkscan.js — Ink-Scan: nicht-Null-Byte-Anteil pro Kandidaten-Kachel
// Ziel: Zelle mit niedrigem "ink" = Punkt-Glyph kalibriert cell->Tile-Adresse.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const files = [505, 506, 507, 508, 509, 517].map(n => 'D_SAVIOR/PROGRAM.' + n);
// Zellen: EU '.'=0x0102, FR '.'=0x00e0; plus 514-Zeile2-Zellen + Directory-Ersteinträge
const cells = [0x005e, 0x00e0, 0x00ee, 0x00fc, 0x0102, 0x0178, 0x018c, 0x0f23, 0x0f35];

const B = files.map(f => eu.readFile(f));
for (let fi = 0; fi < files.length; fi++) {
  const F = B[fi];
  for (const st of [16, 32, 64]) {
    const parts = cells.map(c => {
      const off = c * st;
      if (off + st > F.length) return c.toString(16).padStart(4, '0') + ':out';
      let ink = 0;
      for (let k = 0; k < st; k++) if (F[off + k] !== 0) ink++;
      return c.toString(16).padStart(4, '0') + ':' + String(ink).padStart(3, ' ');
    }).join(' ');
    console.log(files[fi].split('.').pop() + ' stride ' + st + ': ' + parts);
  }
}
