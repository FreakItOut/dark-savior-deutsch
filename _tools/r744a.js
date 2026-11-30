// r744a.js — FR vs EU: geaenderte Dateien und Bytebereiche
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const eu = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
const fr = fs.readFileSync('_work/fr_track1.bin');
const FE = makeFsm(eu), FF = makeFsm(fr);
const files = [];
(function walk(lba, prefix) {
  for (const e of FE.readDir(lba)) {
    if (e.name === '.' || e.name === '..') continue;
    if (e.dir) walk(e.extent, prefix + e.name + '/');
    else files.push({ path: prefix + e.name, extent: e.extent, size: e.size });
  }
})(20, '');
function rd(F, f) { return F.payload(f.extent, Math.max(1, Math.ceil(f.size / 2048))).slice(0, f.size); }
console.log('Geaenderte Dateien:');
for (const f of files) {
  if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > eu.length) continue;
  const a = rd(FE, f), b = rd(FF, f);
  let n = 0, first = -1, last = -1;
  for (let i = 0; i < f.size; i++) if (a[i] !== b[i]) { n++; if (first < 0) first = i; last = i; }
  if (n) console.log(f.path.padEnd(26) + ' diff=' + String(n).padStart(6) + '  ' + (first >= 0 ? '0x' + first.toString(16) + '..0x' + last.toString(16) : ''));
  // FR-Datei sichern
  if (n && /PROGRAM\.(004|506|514|515)$|0BOOT/.test(f.path)) fs.writeFileSync('_work/fr_' + f.path.replace(/[\/\\]/g, '_'), b);
}
