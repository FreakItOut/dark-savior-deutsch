// font_scan2.js — KORRIGIERTER Font-Scan: iteriert die iso_files_de.json ARRAY-Elemente
// (nicht Object.keys!), und findet Tile-Runs mit Font-charakteristischen Paletten-Werten.
// Ausgabe: Kandidaten-Regionen je Datei + FR-Diff in diesen Regionen (Font-Atlas-Nachweis).
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);

const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
if (!Array.isArray(isoFiles)) { console.log('iso_files_de.json ist kein Array — Struktur:', Object.keys(isoFiles)); process.exit(1); }
console.log('Dateien in iso_files_de.json:', isoFiles.length, '(Array OK)');

// Tile-Nibbel-Werte aus einem 32-Byte-Block (Layout-unabhängig für die Palette-Zählung)
function tileStats(buf, off) {
  const count = new Uint16Array(16);
  for (let i = 0; i < 32; i++) {
    const v = buf[off + i];
    count[v >> 4]++; count[v & 0xF]++;
  }
  let distinct = 0, dom = 0;
  for (let i = 0; i < 16; i++) { if (count[i] > 0) distinct++; if (count[i] > dom) dom = count[i]; }
  return { distinct, dom: dom / 64, count: Array.from(count) };
}
function isFontTile(st) { return st.distinct <= 3 && st.dom > 0.44; }

const results = [];
for (const f of isoFiles) {
  const label = f.file;
  let buf;
  try { buf = euFsm.readFile(label); } catch (e) { continue; }
  const nT = Math.floor(buf.length / 32);
  let run = 0, runStart = -1;
  for (let t = 0; t < nT; t++) {
    const st = tileStats(buf, t * 32);
    if (isFontTile(st)) { if (run === 0) runStart = t; run++; }
    else { if (run >= 24) results.push({ label, start: runStart, len: run }); run = 0; }
  }
  if (run >= 24) results.push({ label, start: runStart, len: run });
}
results.sort((x, y) => y.len - x.len);
console.log('Font-Kandidaten-Runs (>=24 Tiles, <=3 Farben):', results.length);
for (const r of results.slice(0, 25)) console.log(`  ${r.label}@t${r.start} ${r.len} Tiles (${(r.len / 16).toFixed(1)} char-hoehen)`);

// FR-Diff je Kandidat: geaenderte Bytes im Region
console.log('\n--- FR-Diff in den Top-Regionen (Font-Umbau-Nachweis) ---');
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
for (const r of results.slice(0, 12)) {
  let a, b;
  try { a = euFsm.readFile(r.label); b = frFsm.readFile(r.label); } catch (e) { continue; }
  let diff = 0;
  const s = r.start * 32, e = Math.min(a.length, (r.start + r.len) * 32);
  for (let i = s; i < e; i++) if (a[i] !== b[i]) diff++;
  console.log(`  ${r.label}@t${r.start} len=${r.len}  FR-Diff: ${diff} B (${(100 * diff / (e - s)).toFixed(0)} %)`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'font_candidates2.json'), JSON.stringify(results.slice(0, 60), null, 2));
