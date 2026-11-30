// sector_diff.js – Sektorweiser Vergleich DE vs FR, Zuordnung zu ISO-Dateien
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const files = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

const PAY = 2352, DATAOFF = 16;
const totalSectors = Math.floor(deBin.length / PAY);
console.log('Sektoren:', totalSectors, '| Dateien:', files.length);

// pro Datei: LBA-Bereiche
const fileRanges = files.map(f => ({ ...f, lbaStart: f.extent, lbaEnd: f.extent + Math.ceil(f.size / 2048) - 1 }));
// Lücken/Metabereich: ISO-Struktur (PVD + RootDirs + 0BOOT)
const headerEnd = Math.max(...fileRanges.filter(f => !f.file.includes('/')).map(f => f.lbaEnd));

// geänderte Sektoren sammeln
const changedSectors = [];
for (let lba = 0; lba < totalSectors; lba++) {
  const a0 = lba * PAY + DATAOFF, a1 = a0 + 2048;
  const b0 = lba * PAY + DATAOFF, b1 = b0 + 2048;
  if (a1 > deBin.length || b1 > frBin.length) break;
  if (!deBin.slice(a0, a1).equals(frBin.slice(b0, b1))) changedSectors.push(lba);
}
console.log('Geänderte Sektoren:', changedSectors.length);

// zu Dateien zuordnen
const map = new Map();
for (const lba of changedSectors) {
  const f = fileRanges.find(r => lba >= r.lbaStart && lba <= r.lbaEnd);
  const label = f ? f.file : (lba < headerEnd ? 'ISO-Struktur/IP.BIN' : 'FREI/nicht zugeordnet');
  if (!map.has(label)) map.set(label, []);
  map.get(label).push(lba);
}
console.log('\nZugeordnete geänderte Bereiche:');
const out = {};
for (const [label, lbas] of [...map.entries()].sort()) {
  out[label] = { first: lbas[0], last: lbas[lbas.length - 1], count: lbas.length };
  console.log(`  ${label}: ${lbas.length} Sektoren (LBA ${lbas[0]}..${lbas[lbas.length - 1]})`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'sector_diff.json'), JSON.stringify({ changedSectors, map: Object.fromEntries(map) }, null, 2));
