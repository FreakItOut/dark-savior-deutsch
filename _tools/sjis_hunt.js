// sjis_hunt.js — SJIS-String-Suche in den JP-Dateien: die japanischen Dialogstrings finden
// SJIS: Lead 0x81-0x9F/0xE0-0xEF, Trail 0x40-0x7E/0x80-0xFC. Die Runs >= 8 Paare = Text!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const FILES = ['D_SAVIOR/PROGRAM.004', 'D_SAVIOR/PROGRAM.008', 'D_SAVIOR/PROGRAM.009', 'D_SAVIOR/PROGRAM.011',
  'D_SAVIOR/PROGRAM.024', 'D_SAVIOR/PROGRAM.030', 'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.078',
  'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.398', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.496',
  'D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.513'];

function isLead(v) { return (v >= 0x81 && v <= 0x9f) || (v >= 0xe0 && v <= 0xef); }
function isTrail(v) { return (v >= 0x40 && v <= 0x7e) || (v >= 0x80 && v <= 0xfc); }

for (const FILE of FILES) {
  let b;
  try { b = jp.readFile(FILE); } catch (e) { continue; }
  // SJIS-Runs: die Folge von SJIS-Paaren
  const runs = [];
  let st = -1, n = 0;
  for (let i = 0; i + 1 < b.length; i++) {
    if (isLead(b[i]) && isTrail(b[i + 1])) {
      if (st < 0) st = i;
      n++;
      i++; // das Pair überspringen
    } else {
      if (st >= 0 && n >= 8) runs.push({ st, n });
      st = -1; n = 0;
    }
  }
  if (st >= 0 && n >= 8) runs.push({ st, n });
  if (runs.length) {
    console.log(FILE + ': SJIS-Runs=' + runs.length);
    for (const r of runs.slice(0, 6)) {
      // die ersten 40 Bytes hex
      const hexs = Array.from({ length: Math.min(40, r.n * 2) }, (_, k) => b[r.st + k].toString(16).padStart(2, '0')).join(' ');
      console.log('   @' + r.st + ' pairs=' + r.n + ': ' + hexs);
    }
  }
}
// Die Gegenprobe: die FR.024 @141185-Zone (der FR↔JP-Diff!) im Detail — was hat FR da geändert?
console.log('\n=== FR.024 vs JP.024 @141185..141984 (der FR-Edit) ===');
const E24 = fr.readFile('D_SAVIOR/PROGRAM.024'), J24 = jp.readFile('D_SAVIOR/PROGRAM.024');
let diffs = [];
for (let i = 141185; i < 141984; i++) if (E24[i] !== J24[i]) diffs.push(i);
console.log('diff-bytes: ' + diffs.length + '  Bereiche: ' + diffs[0] + '..' + diffs[diffs.length - 1]);
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(J24, 141185, 141280, 'JP @141185');
dh(E24, 141185, 141280, 'FR @141185');
