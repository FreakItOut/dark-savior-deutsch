// fr_only.js – zeigt fr-only Strings der PROGRAM-Dateien
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');

const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);

function extractStrings(buf, minLen = 3) {
  const res = [];
  let cur = '', start = -1;
  const isPrintable = c => (c >= 32 && c < 127);
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (isPrintable(c)) {
      if (cur === '') start = i;
      cur += String.fromCharCode(c);
    } else {
      if (cur.length >= minLen) res.push({ off: start, str: cur });
      cur = ''; start = -1;
    }
  }
  if (cur.length >= minLen) res.push({ off: start, str: cur });
  return res;
}

const changes = { 'PROGRAM.210': 25, 'PROGRAM.211': 25, 'PROGRAM.356': 25, 'PROGRAM.398': 15, 'PROGRAM.400': 15, 'PROGRAM.381': 15 };
for (const prog of Object.keys(changes)) {
  const a = deFsm.readFile('D_SAVIOR/' + prog);
  const b = frFsm.readFile('D_SAVIOR/' + prog);
  const sa = extractStrings(a), sb = extractStrings(b);
  const setA = new Set(sa.map(s => s.str));
  const only = sb.filter(s => !setA.has(s.str));
  console.log(`\n=== ${prog}: ${only.length} FR-only Strings ===`);
  only.slice(0, changes[prog]).forEach(s => console.log(`  @${s.off}  ${JSON.stringify(s.str.slice(0, 110))}`));
}
