// story_rosetta.js - Zeigt ein Text-/Story-Region aus PROGRAM-Datei in allen 3 Disc parallelen:
// EU (englisch), JP (Japanisch), FR (Franzoesisch) direkt verglichen.
// CLI:  node _tools/story_rosetta.js <PROGRAM> <start> <len>
// (Zweck: Die Codierung identifizieren, ohne Emulator-Tests.)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const frFsm = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

function label(buf, off, n) {
  const s = buf.slice(off, Math.min(off + n, buf.length));
  const ascii = Array.from(s).map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
  const hex   = Array.from(s).map(v => v.toString(16).padStart(2, '0')).join(' ');
  return { ascii, hex };
}
const file = process.argv[2] || 'D_SAVIOR/PROGRAM.423';
const start = parseInt(process.argv[3] || '27345', 10);
const len   = parseInt(process.argv[4] || '190', 10);
let eu, jp, fr;
try { eu = euFsm.readFile(file); jp = jpFsm.readFile(file); fr = frFsm.readFile(file); }
catch (e) { console.log('skip', file); process.exit(1); }
const maxL = Math.max(eu.length, jp.length, fr.length);
console.log(`== ${file} @${start}..${start + len} ==`);
for (let o = start; o < start + len && o < maxL; o += 16) {
  const euL = label(eu, o, 16), jpL = label(jp, o, 16), frL = label(fr, o, 16);
  const same = euL.ascii === jpL.ascii && jpL.ascii === frL.ascii;
  console.log(`@${o.toString(10).padStart(6)}  ` + (same ? '== identisch' : '!= DIFF'));
  console.log('     EU ' + euL.ascii + '   | ' + euL.hex);
  console.log('     JP ' + jpL.ascii + '   | ' + jpL.hex);
  console.log('     FR ' + frL.ascii + '   | ' + frL.hex);
  console.log('');
}
