// corpus.js – Baut .txt-Korpus der Text-Diffs für alle geänderten Dateien.
// Für jede Datei: alle Läufe über geänderte Regionen in beiden Versionen, die sich ähneln.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const fileIndex = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

const outDir = path.join(ROOT, '_work', 'corpus');
fs.mkdirSync(outDir, { recursive: true });

for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (label === 'ISO-Struktur/IP.BIN' || label === 'FREI/nicht zugeordnet') continue;
  const prog = label.includes('/') ? label.slice(label.indexOf('/') + 1) : label;
  const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog;
  const a = deFsm.readFile(isoPath);
  const b = frFsm.readFile(isoPath);
  const extent = label === '0BOOT.BIN' ? 35 : fileIndex.find(f => f.file === (label === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog)).extent;
  const secIdx = new Set(lbas.filter(l => l >= extent && l < extent + Math.ceil(a.length / 2048)).map(l => l - extent));
  if (!secIdx.size) continue;
  const ranges = [];
  {
    const arr = [...secIdx].sort((x, y) => x - y);
    let s = arr[0], prev = arr[0];
    for (const v of arr.slice(1)) {
      if (v === prev + 1) { prev = v; continue; }
      ranges.push([s * 2048, (prev + 1) * 2048]); s = v; prev = v;
    }
    ranges.push([s * 2048, (prev + 1) * 2048]);
  }
  const lines = [];
  let lineNo = 0;
  for (const [r0, r1] of ranges) {
    for (let i = r0; i < r1; i++) {
      if (a[i] !== b[i]) {
        // Slot mit NUL-Ausdehnung +- 100
        let s0 = i, s1 = i;
        for (let k = i - 1; k >= Math.max(0, i - 120); k--) {
          if (a[k] === 0 && b[k] === 0) { s0 = k + 1; break; }
        }
        for (let k = i; k < Math.min(Math.max(a.length, b.length), i + 240); k++) {
          if ((a[k] === 0 && b[k] === 0) || k > r1) { s1 = k; break; }
        }
        const de = a.slice(s0, s1).toString('latin1').replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '·');
        const fr = b.slice(s0, s1).toString('latin1').replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '·');
        const slotLen = s1 - s0;
        if ((de.match(/[A-Za-z]/g) || []).length + (fr.match(/[A-Za-z]/g) || []).length >= 4 && slotLen <= 512) {
          lines.push(`@${s0} (len ${slotLen})  DE ${de.replace(/\x0d/g, '')}`);
          lines.push(`            FR ${fr.replace(/\x0d/g, '')}`);
          i = s1;
        }
      }
    }
  }
  if (lines.length) {
    fs.writeFileSync(path.join(outDir, prog.replace(/\.BIN$/, '') + '.txt'), lines.join('\n') + '\n');
  }
}
console.log('Korpus-Dateien:', fs.readdirSync(outDir).length);
