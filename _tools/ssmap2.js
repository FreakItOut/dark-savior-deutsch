// ssmap2.js — Die Textzeilen-Extraktion: alle Zeilen mit den ASCII-Band-Werten
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VRAM = 0x1c7bd6;

// Der Textzeilen-Scan: die 32-u16-Fenster, die Werte < 0x1000, das Band < 0x80
// (die Zeichen = 0x20-0x7F, das Space = 0)
console.log('=== Die Textzeilen (die 32-Tile-Fenster, das Band 0x00-0x7F, >= 8 Zeichen) ===');
const rows = [];
for (let off = 0; off + 64 <= 0x80000; off += 2) {
  let vals = [], ok = true, nz = 0;
  for (let k = 0; k < 32; k++) {
    const v = ss[VRAM + off + k * 2] | (ss[VRAM + off + k * 2 + 1] << 8);
    if (v >= 0x80) { ok = false; break; }
    if (v !== 0) nz++;
    vals.push(v);
  }
  if (ok && nz >= 8) rows.push({ off, vals, nz });
}
console.log('Die Zeilen-Kandidaten: ' + rows.length);

// Die Zeilen-Pitch-Analyse: die Abstände der Funde
const offs = rows.map(r => r.off);
const pitches = new Map();
for (let i = 1; i < offs.length; i++) {
  const d = offs[i] - offs[i - 1];
  pitches.set(d, (pitches.get(d) || 0) + 1);
}
console.log('Die Pitch-Histogramm (die Top-8): ' + [...pitches.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([d, c]) => d + '×' + c).join(', '));

// Die Ausgabe: alle Zeilen als ASCII
let prev = -999;
let count = 0;
for (const r of rows) {
  if (r.off - prev < 0x40) continue; // die Dedupe der Überlappungen
  prev = r.off;
  const txt = r.vals.map(v => v === 0 ? ' ' : (v >= 0x20 && v < 0x7F) ? String.fromCharCode(v) : '<' + v.toString(16) + '>').join('');
  console.log('  @0x' + r.off.toString(16).padStart(6) + ' (' + r.nz + ' nz): ' + txt);
  if (++count >= 80) { console.log('  ...'); break; }
}
