// text_catalog3.js – Korrigiert: nur geänderte Sektoren auswerten + Überlappungs-Runs vergleichen.
// Erzeugt einen saubere Slots-Liste {file, off, len, de, fr}
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const fileIndex = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extentOf = new Map(fileIndex.map(f => [f.file, f.extent]));

function isTextByte(c) { return c >= 32 && c < 127; }
function extractRunsFrom(ranges, a, b) {
  // runs = max Läufe über geänderte Regionen: für Offsets in ranges getrennt prüfen
  const runs = [];
  for (const r of ranges) {
    let start = -1;
    for (let i = r[0]; i <= r[1]; i++) {
      const printable = i <= r[1] && i < a.length && isTextByte(a[i]) && i < b.length && isTextByte(b[i]);
      if (printable && start < 0) start = i;
      else if (!printable) {
        if (start >= 0 && i - start >= 3) runs.push({ start, end: i, str: a.slice(start, i).toString('latin1'), strB: b.slice(start, i).toString('latin1') });
        start = -1;
      }
    }
  }
  return runs;
}

const results = [];
for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (label === 'ISO-Struktur/IP.BIN' || label === 'FREI/nicht zugeordnet') continue;
  const prog = label.includes('/') ? label.slice(label.indexOf('/') + 1) : label;
  const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog;
  const a = deFsm.readFile(isoPath);
  const b = frFsm.readFile(isoPath);
  const extent = label === '0BOOT.BIN' ? 35 : extentOf.get(isoPath.replace('0BOOT.BIN', '0BOOT.BIN'));
  // geänderte Bytes-Indizes (limitiert: nur relevanten Datei-Sektoren-LBA)
  const ranges = [];
  const sectorPrefix = new Set();
  for (const lba of lbas) {
    if (lba >= extent && lba < extent + Math.ceil(a.length / 2048)) {
      sectorPrefix.add(lba - extent);
    }
  }
  const sorted = [...sectorPrefix].sort((x, y) => x - y);
  // merge contiguous sector indices into ranges
  let s0 = -1, prev = -1;
  for (const s of sorted) {
    if (s0 < 0) { s0 = s; prev = s; continue; }
    if (s === prev + 1) { prev = s; continue; }
    ranges.push([s0 * 2048, (prev + 1) * 2048]);
    s0 = s; prev = s;
  }
  if (s0 >= 0) ranges.push([s0 * 2048, (prev + 1) * 2048]);
  if (!ranges.length) continue;
  runs = extractRunsFrom(ranges, a, b);
  // Runs, die inhaltlich DE!=FR sind, katalogisieren
  const slots = [];
  for (const r of runs) {
    if (r.str !== r.strB && r.str !== null) {
      slots.push({ off: r.start, len: r.end - r.start, de: r.str, fr: r.strB });
    }
  }
  if (slots.length) results.push({ file: prog, lbaRange: [basMin(lbas), basMax(lbas)], ranges, slots });
}
function basMin(a) { return Math.min(...a); }
function basMax(a) { return Math.max(...a); }

let total = 0;
for (const r of results) total += r.slots.length;
console.log('Dateien:', results.length, '| Slots:', total);
const sortedByCount = [...results].sort((p, q) => q.slots.length - p.slots.length).slice(0, 15);
sortedByCount.forEach(r => console.log(`  ${r.file}: ${r.slots.length}`));
fs.writeFileSync(path.join(ROOT, '_work', 'text_slots_v3.json'), JSON.stringify(results, null, 2));
console.log('-> _work/text_slots_v3.json');
