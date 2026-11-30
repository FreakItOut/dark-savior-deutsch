// diffmat.js — Diff-Matrix EU↔FR↔JP fuer alle D_SAVIOR/* und 0BOOT.BIN.
// Zeigt, welche Dateien FR wirklich anfasst (System-Slots klein, Story gross?).
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = {
  EU: makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))),
  FR: makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))),
  JP: makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'))),
};
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const files = isoFiles.map(f => f.file).filter(f => f === '0BOOT.BIN' || f.startsWith('D_SAVIOR/'));
const rows = [];
for (const label of files) {
  let eu, fr, jp;
  try { eu = discs.EU.readFile(label); } catch (e) { continue; }
  try { fr = discs.FR.readFile(label); } catch (e) { fr = null; }
  try { jp = discs.JP.readFile(label); } catch (e) { jp = null; }
  const diff = (a, b) => { if (!a || !b) return -1; const n = Math.min(a.length, b.length); let d = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) d++; return d; };
  rows.push({ label, size: eu.length, dEFR: diff(eu, fr), sizeFR: fr ? fr.length : -1, dEJP: diff(eu, jp), sizeJP: jp ? jp.length : -1, dFRJP: diff(fr, jp) });
}
console.log('file                       size    EU↔FR   FR-Size   EU↔JP   JP-Size  FR↔JP');
for (const r of rows) {
  if (r.dEFR > 0 || r.dEJP >= 0 && r.dEJP > 0) console.log(
    `${r.label.padEnd(26)} ${String(r.size).padStart(8)} ${String(r.dEFR).padStart(8)} ${String(r.sizeFR).padStart(9)} ${String(r.dEJP).padStart(8)} ${String(r.sizeJP).padStart(9)} ${String(r.dFRJP).padStart(7)}`
  );
}
// Summen
const sum = k => rows.reduce((a, r) => a + Math.max(0, r[k]), 0);
console.log('\nSumme EU↔FR:', sum('dEFR'), ' EU↔JP:', sum('dEJP'), ' FR↔JP:', sum('dFRJP'));
const efrFiles = rows.filter(r => r.dEFR > 0).length;
console.log('Dateien mit EU↔FR-Diff:', efrFiles, 'von', rows.length);
fs.writeFileSync(path.join(ROOT, '_work', 'diffmat.json'), JSON.stringify(rows, null, 2));
