// codec_pairs.js — Identifiziert in einem Story-File die Segmente, in EU/JP *unterminated* Equi-length
// nutzen und zeigt die byte-weise Substitutionen. Ziel: Glyph-ID mapping extrahieren.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const jpBin = fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'));
const euFsm = makeFsm(euBin), jpFsm = makeFsm(jpBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const isoDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const isoJp = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_jp.json'), 'utf8'));
const extByName = Object.fromEntries(isoDe.map(f => [f.file, f.extent]));
const extJpByName = Object.fromEntries(isoJp.map(f => [f.file, f.extent]));

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.423';
let a, b;
try { a = euFsm.readFile(label); b = jpFsm.readFile(label); } catch (e) { console.log('skip'); process.exit(1); }
const n = Math.min(a.length, b.length);
// pair list
const pairs = new Map();
const seqs = [];
let pos = 0;
while (pos < n) {
  if (a[pos] !== b[pos]) {
    let start = pos, end = pos;
    while (pos < n && a[pos] !== b[pos]) { end = pos; pos++; }
    if (end - start + 1 <= 32) {
      seqs.push({ start, end, a: Array.from(a.slice(start, end + 1)), b: Array.from(b.slice(start, end + 1)) });
      for (let k = start; k <= end; k++) {
        const key = a[k] << 8 | b[k];
        pairs.set(key, (pairs.get(key) || 0) + 1);
      }
    }
  } else pos++;
}
console.log(`== ${label}: segs with same-length EU↔JP ==`);
for (const sq of seqs.slice(0, 16)) {
  const mk = arr => arr.map(v => v.toString(16).padStart(2, '0')).join(' ');
  console.log(`@${sq.start} (${sq.end - sq.start + 1} B)\n  EU ${mk(sq.a)}\n  JP ${mk(sq.b)}`);
}
const entries = [...pairs.entries()].sort((x, y) => y[1] - x[1]);
console.log('--- Top (EU → JP) pairs ---');
for (const [key, cnt] of entries.slice(0, 40)) {
  const eu = key >> 8, jp = key & 0xFF;
  const ch = v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
  console.log(`  EU 0x${eu.toString(16).padStart(2, '0')}(${ch(eu)})  ->  JP 0x${jp.toString(16).padStart(2, '0')}(${ch(jp)})  x${cnt}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'codec_pairs_' + label.replace(/[\\/]/g, '_') + '.csv'),
  ['eu_byte,jp_byte,count'].concat(entries.map(([k, c]) => `${k >> 8},${k & 0xFF},${c}`)).join('\n') + '\n');
