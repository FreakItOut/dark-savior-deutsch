// strings_all.js – Extrahiert druckbare Strings aus den geänderten Dateien (DE vs FR),
// Listet die Unterschiede und schreibt CSVs.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');

const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);

const changed = ['PROGRAM.125','PROGRAM.152','PROGRAM.155','PROGRAM.164','PROGRAM.165','PROGRAM.174','PROGRAM.175',
  'PROGRAM.210','PROGRAM.211','PROGRAM.240','PROGRAM.241','PROGRAM.279','PROGRAM.281','PROGRAM.307','PROGRAM.345',
  'PROGRAM.352','PROGRAM.356','PROGRAM.361','PROGRAM.381','PROGRAM.391','PROGRAM.398','PROGRAM.400','PROGRAM.403',
  'PROGRAM.412','PROGRAM.423','PROGRAM.425','PROGRAM.428','PROGRAM.437'];

function extractStrings(buf, minLen = 3) {
  const res = [];
  let cur = '', start = -1;
  const isPrintable = c => (c >= 32 && c < 127) || c === 10 || c === 13 || c === 9;
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (isPrintable(c) && c !== (null)) {
      if (cur === '') start = i;
      cur += (c >= 32 && c < 127) ? String.fromCharCode(c) : (c === 10 ? '\\n' : c === 13 ? '' : '\\t');
    } else {
      if (cur.length >= minLen) res.push({ off: start, str: cur });
      cur = ''; start = -1;
    }
  }
  if (cur.length >= minLen) res.push({ off: start, str: cur });
  return res;
}

const summary = [];
for (const prog of changed) {
  const a = deFsm.readFile('D_SAVIOR/' + prog);
  const b = frFsm.readFile('D_SAVIOR/' + prog);
  const sa = extractStrings(a), sb = extractStrings(b);
  const diffLines = [];
  const joinedA = new Set(sa.map(s => s.str));
  const joinedB = new Set(sb.map(s => s.str));
  for (const s of sa) if (!joinedB.has(s.str)) diffLines.push({ where: 'de-only', off: s.off, str: s.str });
  for (const s of sb) if (!joinedA.has(s.str)) diffLines.push({ where: 'fr-only', off: s.off, str: s.str });
  console.log(`\n=== ${prog}  (DE ${a.length}B -> FR ${b.length}B, Strings de ${sa.length} vs fr ${sb.length}) ===`);
  diffLines.slice(0, 40).forEach(d => console.log(`  [${d.where}] @${d.off}  ${JSON.stringify(d.str.slice(0, 130))}`));
  summary.push({ prog, deStrings: sa.length, frStrings: sb.length, changedStrings: diffLines.length });
}
console.log('\nÜbersicht:');
summary.forEach(s => console.log(`  ${s.prog}: DE ${s.deStrings} Strings / FR ${s.frStrings} Strings / geändert ${s.changedStrings}`));
// speichert die Änderungen als JSON
fs.writeFileSync(path.join(ROOT, '_work', 'string_diffs.json'), JSON.stringify(summary, null, 2));
