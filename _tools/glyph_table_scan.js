// glyph_table_scan.js - Findet in allen Programms/0BOOT-Dateien Regionen mit
// monotone BE16-Inkrementen (= Glyph-ID-Tabelle JavaScript). Skaliere: [$table]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const candidates = isoFiles.filter(f => f.file.endsWith('0BOOT.BIN') || (f.file.startsWith('D_SAVIOR/PROGRAM.') && parseInt(f.file.split('.')[1], 10) < 100)); // Erste 100 Programme + 0BOOT

console.log('Scanning ' + candidates.length + ' Dateien nach BE16-Tabelle ...');
for (const f of candidates) {
  const label = f.file;
  let buf;
  try { buf = euFsm.readFile(label); } catch (e) { continue; }
  const N = buf.length;
  // BE16-Monotonie-Score: fuer jedes i: count BU16 entries with difference of 1 or 2
  const cnt = new Uint16Array(Math.ceil(N / 2));
  for (let i = 0; i + 1 < N; i += 2) {
    const a = (buf[i] << 8) | buf[i + 1];
    const b = (buf[i + 2] << 8) | buf[i + 3];
    if ((b - a === 1) || (b - a === 2)) {
      cnt[i / 2]++;
    }
  }
  // Find runs of high-count
  let runStart = -1, runLen = 0;
  const results = [];
  for (let k = 0; k < cnt.length; k++) {
    if (cnt[k] >= 3) {
      if (runLen === 0) runStart = k;
      runLen++;
    } else {
      if (runLen >= 16) results.push({ start: runStart * 2, len: runLen * 2 });
      runStart = -1; runLen = 0;
    }
  }
  if (runLen >= 16) results.push({ start: runStart * 2, len: runLen * 2 });
  if (results.length) {
    console.log(`${label}: ${results.length} BE16-Mono-Regionen`);
    for (const r of results.slice(0, 5)) {
      // exhibit start values
      let si = r.start;
      const vals = [];
      for (let k = si; k < Math.min(si + 48, N - 1); k += 2) vals.push(((buf[k] << 8) | buf[k + 1]).toString(16).padStart(4, '0'));
      console.log(`  @0x${r.start.toString(16)} len=${r.len}: ` + vals.join(' '));
    }
  }
}
