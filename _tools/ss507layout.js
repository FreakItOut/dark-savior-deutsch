// ss507layout.js — Der 507-Aufbau: die Pointer-Tabelle + die Sektionen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BASE = 0x2B9000;

// Die Pointer-Tabelle: die ersten 0x80 B als BE-u32, die plausiblen sammeln
console.log('=== Die Header-Strings (u32 BE ab 0x00) ===');
const ptrs = [];
for (let o = 0; o < 0x80; o += 4) {
  const v = E.readUInt32BE(o);
  const off = v - BASE;
  const ok = (off >= 0 && off < E.length);
  console.log('@0x' + o.toString(16).padStart(2, '0') + ': 0x' + v.toString(16).padStart(8, '0') + (ok ? '  -> die Sektion 0x' + off.toString(16) : ''));
  if (ok) ptrs.push(off);
}

// Die Sektionen: je 48 B
console.log('\n=== Die Sektionen (je 48 B) ===');
const uniq = [...new Set(ptrs)].sort((a, b) => a - b).slice(0, 8);
for (const off of uniq) {
  let hx = '';
  for (let k = off; k < Math.min(off + 48, E.length); k++) hx += E[k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + off.toString(16) + ': ' + hx);
}

// Die Byte-Verteilung in den Sektionen (der Text waere ~0x20-0x5F-lastig)
for (const off of uniq) {
  const h = {};
  for (let k = off; k < Math.min(off + 2048, E.length); k++) h[E[k]] = (h[E[k]] || 0) + 1;
  const top = Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 8);
  console.log('0x' + off.toString(16) + ': ' + top.map(([k, n]) => k.toString(16) + ':' + n).join(' '));
}
