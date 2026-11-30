// r160d.js — Welche Dateien unterscheiden sich EU <-> FR? (Gesamtkarte der Textstellen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const list = JSON.parse(fs.readFileSync('_work/iso_files_de.json', 'utf8'));
console.log('Dateien im ISO: ' + list.length);

const rows = [];
for (const ent of list) {
  const nm = ent.file;
  if (nm.endsWith('/') || ent.size === 0) continue;
  let a, b;
  try { a = EU.readFile(nm); } catch (e) { continue; }
  try { b = FR.readFile(nm); } catch (e) { continue; }
  if (a.length !== b.length) { rows.push({ nm, a: a.length, diff: -1, note: 'LAENGE ' + b.length }); continue; }
  let d = 0, first = -1, last = -1;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { d++; if (first < 0) first = i; last = i; }
  if (d) rows.push({ nm, a: a.length, diff: d, first, last });
}
rows.sort((x, y) => (y.diff < 0 ? 1e12 : y.diff) - (x.diff < 0 ? 1e12 : x.diff));
console.log('=== Dateien mit Unterschieden: ' + rows.length + ' ===');
for (const r of rows) {
  console.log(r.nm.padEnd(26) + ' size=' + String(r.a).padStart(8) + ' diff=' + String(r.diff).padStart(7) +
    (r.diff > 0 ? '  first=0x' + r.first.toString(16) + ' last=0x' + r.last.toString(16) + ' (' + (100 * r.diff / r.a).toFixed(1) + '%)' : '') +
    (r.note ? '  ' + r.note : ''));
}
