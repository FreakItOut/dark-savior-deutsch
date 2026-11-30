// iso_fs.js – Dateien aus einem MODE1/2352-Track nach ISO-Pfad lesen
const fs = require('fs');

const PAY = 2352, DATAOFF = 16;

function makeFsm(bin) {
  function payload(lba, n = 1) {
    const out = Buffer.alloc(2048 * n);
    for (let i = 0; i < n; i++) {
      const s = (lba + i) * PAY + DATAOFF;
      bin.copy(out, 2048 * i, s, s + 2048);
    }
    return out;
  }
  function readDir(lba) {
    const first = payload(lba);
    const dirSize = first.readUInt32LE(10);
    const sectors = Math.ceil(dirSize / 2048);
    const data = payload(lba, sectors);
    const entries = [];
    let off = 0;
    while (off < dirSize && off < data.length) {
      const len = data[off];
      if (len === 0) { off = Math.ceil((off + 1) / 2048) * 2048; continue; }
      const fnLen = data[off + 32];
      const raw = data[off + 33 + (fnLen === 1 ? 0 : 0)];
      if (fnLen === 1 && (data[off + 33] === 0 || data[off + 33] === 1)) { off += len; continue; }
      let name = data.slice(off + 33, off + 33 + fnLen).toString('latin1');
      const sem = name.indexOf(';');
      if (sem > 0) name = name.slice(0, sem);
      const flags = data[off + 25];
      entries.push({ name, extent: data.readUInt32LE(off + 2), size: data.readUInt32LE(off + 10), dir: !!(flags & 2) });
      off += len;
    }
    return entries;
  }
  function lookup(isoPath) {
    let entries = readDir(20);
    const parts = isoPath.replace(/\\/g, '/').split('/').filter(Boolean);
    let cur = null;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      cur = entries.find(e => e.name.toUpperCase() === p.toUpperCase());
      if (!cur) {
        // mit Versionssuffix Probieren
        cur = entries.find(e => e.name.toUpperCase().startsWith(p.toUpperCase()));
      }
      if (!cur) throw new Error('Nicht gefunden: ' + isoPath + ' (' + p + ')');
      if (cur.dir && i < parts.length - 1) entries = readDir(cur.extent);
    }
    if (cur.dir) throw new Error('Ist ein Verzeichnis: ' + isoPath);
    return cur; // {name, extent, size}
  }
  function readFile(isoPath) {
    const f = lookup(isoPath);
    const sec = Math.ceil(f.size / 2048);
    return payload(f.extent, sec).slice(0, f.size);
  }
  return { payload, readDir, lookup, readFile };
}

module.exports = { makeFsm, PAY, DATAOFF };

if (require.main === module) {
  const ROOT = path.resolve(__dirname, '..');
  const binDe = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
  const fsm = makeFsm(binDe);
  const prog = fsm.readFile('D_SAVIOR/PROGRAM.400');
  console.log('PROGRAM.400 Größe:', prog.length);
  console.log(prog.slice(0, 128));
  const b = fsm.readFile('D_SAVIOR/0BOOT.BIN');
  console.log('Falsch:', b.length);
}
