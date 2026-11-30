// iso_parse.js – Parst das ISO9660-Dateisystem eines MODE1/2352-Tracks.
// Nutzungsdaten beginnen je Sektor bei Offset 16 (2048 Bytes Nutzlast).
// Sektor-Nutzung nutzt Version 1.2.0 mit Verzeichnissen " filmmakers".
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BIN = path.join(ROOT, '_work', 'fr_track1.bin');

const bin = fs.readFileSync(BIN);
const PAY = 2352, DATAOFF = 16;

// Lesefunktionen auf Sektor-Nutzlast-Basis
function readSectorPayload(lba, n = 1) {
  const out = Buffer.alloc(2048 * n);
  for (let i = 0; i < n; i++) {
    bin.copy(out, 2048 * i, (lba + i) * PAY + DATAOFF, (lba + i) * PAY + DATAOFF + 2048);
  }
  return out;
}
function sU16(b, o) { return b.readUInt16LE(o); }
function sU32(b, o) { return b.readUInt32LE(o); }

// PVD an LBA 16
const pvd = readSectorPayload(16);
const pvdName = pvd.slice(40, 72).toString('latin1').trim();
console.log('PVD Volume ID:', pvdName, '| System:', pvd.slice(8, 40).toString('latin1').trim(), '| LBA16-Ident:', pvd.slice(1, 6).toString('latin1'));

const rootDirRecord = pvd.slice(156, 156 + 34);
const rootExtentLBA = rootDirRecord.readUInt32LE(2);
const rootSize = rootDirRecord.readUInt32LE(10);
console.log('Root-Verzeichnis: LBA', rootExtentLBA, 'Größe', rootSize);

// Sektor-Größe für Verzeichnis-Eintrag
function parseDirRecords(lba, size) {
  const sectors = Math.ceil(size / 2048);
  const payload = readSectorPayload(lba, sectors);
  const files = [];
  let off = 0;
  while (off < size) {
    let len = payload[off];
    if (len === 0) {
      // zum nächsten Sektoren-Anfang springen
      off = Math.floor(off / 2048) * 2048 + 2048;
      continue;
    }
    const flags = payload[off + 25];
    const extent = payload.readUInt32LE(off + 2);
    const dsize = payload.readUInt32LE(off + 10);
    const fnLen = payload[off + 32];
    const name = payload.slice(off + 33, off + 33 + fnLen).toString('latin1');
    if (name !== '.' && name !== '..') {
      files.push({ name, extent, size: dsize, flags: flags & 2 ? 'DIR' : 'FILE' });
    }
    off += len;
  }
  return files;
}

const rootFiles = parseDirRecords(rootExtentLBA, rootSize);
console.log('\nWurzelverzeichnis (' + rootFiles.length + ' Einträge):');
const total = rootFiles.reduce((s, f) => s + (f.flags === 'FILE' ? f.size : 0), 0);
console.log('Gesamtgröße FILES:', total);
rootFiles.forEach(f => console.log(`  ${f.flags}  ${f.name}  LBA ${f.extent}  Größe ${f.size}`));
fs.writeFileSync(path.join(__dirname, '..', '_work', 'root_files.json'), JSON.stringify(rootFiles, null, 2));
