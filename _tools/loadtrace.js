// loadtrace.js — Der 507-Load-Trace: die LBA + die Referenzen im 0BOOT
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent);
const f507 = files.find(e => e.name === 'PROGRAM.507');
console.log('507: extent=' + f507.extent + ' size=' + f507.size + ' LBA=' + f507.extent);
const b = eu.readFile('0BOOT.BIN');
console.log('0BOOT: ' + b.length + ' B');
// Suche: die LBA-Wert (BE32, BE16, LE16)
const lba = f507.extent;
for (const [tag, match] of [
  ['BE32', [lba >> 24 & 255, lba >> 16 & 255, lba >> 8 & 255, lba & 255]],
  ['BE16', [lba >> 8 & 255, lba & 255]],
  ['LE16', [lba & 255, lba >> 8 & 255]],
]) {
  const hits = [];
  for (let i = 0; i + match.length <= b.length && hits.length < 10; i++) {
    let ok = true;
    for (let k = 0; k < match.length; k++) if (b[i + k] !== match[k]) { ok = false; break; }
    if (ok) hits.push(i);
  }
  if (hits.length) console.log(tag + ' LBA=' + lba + ': ' + hits.map(h => '0x' + h.toString(16)).join(','));
}
// Suche: der Datei-Index 507 (0x01FB BE16 / 0xFB01 LE16)
for (const [tag, b0, b1] of [['idx-BE16', 0x01, 0xFB], ['idx-LE16', 0xFB, 0x01]]) {
  const hits = [];
  for (let i = 0; i + 1 < b.length && hits.length < 10; i++) {
    if (b[i] === b0 && b[i + 1] === b1) hits.push(i);
  }
  if (hits.length) console.log(tag + ': ' + hits.map(h => '0x' + h.toString(16)).join(','));
}
// Suche: die Nachbar-Datei 506 und 508 (die Index-Nachbarn = die Tabelle!)
for (const idx of [506, 508]) {
  const hits = [];
  const b0 = (idx >> 8) & 255, b1 = idx & 255;
  for (let i = 0; i + 1 < b.length && hits.length < 5; i++) {
    if (b[i] === b0 && b[i + 1] === b1) hits.push(i);
  }
  if (hits.length) console.log('idx-' + idx + ': ' + hits.map(h => '0x' + h.toString(16)).join(','));
}
// Die Datei-Tabelle im 0BOOT: suche die konsekutiven extents (die LBA-Tabelle!)
// 505-517 = die konsekutiven Dateien; deren LBAs = die Tabelle im Loader!
const lb505 = files.find(e => e.name === 'PROGRAM.505');
const lb506 = files.find(e => e.name === 'PROGRAM.506');
console.log('\n505 extent=' + lb505.extent + ', 506 extent=' + lb506.extent + ', 507 extent=' + f507.extent);
// Suche die konsekutiven LBA-Paare (506+507) als BE32 im 0BOOT
const p6 = lb506.extent, p7 = f507.extent;
for (let i = 0; i + 7 < b.length; i++) {
  const v6 = (b[i] << 24) | (b[i+1] << 16) | (b[i+2] << 8) | b[i+3];
  const v7 = (b[i+4] << 24) | (b[i+5] << 16) | (b[i+6] << 8) | b[i+7];
  if (Math.abs(v6 - p6) < 100 && Math.abs(v7 - p7) < 100) {
    console.log('LBA-Tabelle @0x' + i.toString(16) + ': v6=' + v6 + ' v7=' + v7 + ' (die Diskrepanz: ' + (v6-p6) + ',' + (v7-p7) + ')');
  }
}
