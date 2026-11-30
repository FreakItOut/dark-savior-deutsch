// iso_list_all.js – Rekursiver Scan aller Verzeichnisse (EU Original vs FRENCH)
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FILES = {
  de: path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'),
  fr: path.join(ROOT, '_work', 'fr_track1.bin'),
  jp: path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'),
};

function makeReader(bin) {
  const PAY = 2352, DATAOFF = 16;
  return {
    payload(lba, n = 1) {
      const out = Buffer.alloc(2048 * n);
      for (let i = 0; i < n; i++) bin.copy(out, 2048 * i, (lba + i) * PAY + DATAOFF, (lba + i) * PAY + DATAOFF + 2048);
      return out;
    },
  };
}

function readDirFully(read, lba) {
  // Directory-Größe ermitteln: erster Eintrag "." gibt die Directory-Länge an
  const first = read.payload(lba);
  const dirSize = first.readUInt32LE(10); // "."-Record: Datenlänge = Größe des Verzeichnisses
  const sectors = Math.ceil(dirSize / 2048);
  const payload = read.payload(lba, sectors);
  const entries = [];
  let off = 0;
  while (off < dirSize && off < payload.length) {
    const len = payload[off];
    if (len === 0) { off = Math.ceil((off + 1) / 2048) * 2048; continue; }
    const flags = payload[off + 25];
    const extent = payload.readUInt32LE(off + 2);
    const dsize = payload.readUInt32LE(off + 10);
    const fnLen = payload[off + 32];
    let name = payload.slice(off + 33, off + 33 + fnLen).toString('latin1');
    if (fnLen === 1 && (payload[off + 33] === 0 || payload[off + 33] === 1)) {
      off += len; // '.' / '..' überspringen
      continue;
    }
    const sem = name.indexOf(';');
    if (sem > 0) name = name.slice(0, sem);
    entries.push({ name, extent, size: dsize, dir: !!(flags & 2) });
    off += len;
  }
  return { entries, dirSize };
}

function walkAll(bin) {
  const read = makeReader(bin);
  const pvd = read.payload(16);
  const rootLba = pvd.readUInt32LE(156 + 2);
  const flat = [];
  const seen = new Set();
  function walk(lba, prefix) {
    // Dadurch kein Test mit Sektorchecker - clean
    const { entries } = readDirFully(read, lba);
    for (const e of entries) {
      if (e.name === '.') continue;
      const rel = prefix ? prefix + '/' + e.name : e.name;
      if (e.dir) {
        if (seen.has(e.extent)) { console.log('Achtung: Loop bei', rel); continue; }
        seen.add(e.extent);
        walk(e.extent, rel);
      } else {
        flat.push({ file: rel, extent: e.extent, size: e.size });
      }
    }
  }
  walk(rootLba, '');
  return flat;
}

for (const [k, f] of Object.entries(FILES)) {
  const bin = fs.readFileSync(f);
  const flat = walkAll(bin);
  fs.writeFileSync(path.join(__dirname, '..', '_work', `iso_files_${k}.json`), JSON.stringify(flat, null, 2));
  console.log(`\n=== ${k} ===  ${flat.length} Dateien, Gesamtbytes ${flat.reduce((s, e) => s + e.size, 0)}`);
  // Ordnerübersicht
  const dirs = new Map();
  for (const e of flat) {
    const dir = e.file.includes('/') ? e.file.slice(0, e.file.lastIndexOf('/')) : '(root)';
    dirs.set(dir, (dirs.get(dir) || 0) + 1);
  }
  [...dirs.entries()].sort().forEach(([d, n]) => console.log(`   ${d}: ${n} Dateien`));
}
