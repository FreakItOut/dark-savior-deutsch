// story_map.js - Erzeugt die JP<->EU Byte-Pair-Historie ueber Story-Dateien.
// Ziel: Codec-Mapping ableiten (bijection/affine/table) und Kenntzeichnungen sehen.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

// Story-Dateien (wichtig: gleiche Zwischengroesse, wenig FR-Deltas)
const storyFiles = [
  'D_SAVIOR/PROGRAM.412', 'D_SAVIOR/PROGRAM.423', 'D_SAVIOR/PROGRAM.425',
  'D_SAVIOR/PROGRAM.428', 'D_SAVIOR/PROGRAM.400', 'D_SAVIOR/PROGRAM.437',
  'D_SAVIOR/PROGRAM.398', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.495',
  'D_SAVIOR/PROGRAM.174', 'D_SAVIOR/PROGRAM.361', 'D_SAVIOR/PROGRAM.352', 'D_SAVIOR/PROGRAM.052',
];
const pairMap = new Map(); // (eu << 8) | jp -> count
let totalDiffs = 0;
for (const label of storyFiles) {
  let a, b;
  try { a = euFsm.readFile(label); b = jpFsm.readFile(label); } catch (e) { continue; }
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    totalDiffs++;
    const key = (a[i] << 8) | b[i];
    pairMap.set(key, (pairMap.get(key) || 0) + 1);
  }
}
console.log('Diff-Bytes total:', totalDiffs);
const entries = [...pairMap.entries()].sort((x, y) => y[1] - x[1]);
console.log('--- Top 60 (EU -> JP) Paare ---');
for (const [key, cnt] of entries.slice(0, 60)) {
  const eu = key >> 8, jp = key & 0xFF;
  const ch = v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
  console.log(`  EU 0x${eu.toString(16).padStart(2, '0')}(${ch(eu)})  JP 0x${jp.toString(16).padStart(2, '0')}(${ch(jp)})  x${cnt}  XOR=0x${(eu ^ jp).toString(16).padStart(2, '0')}`);
}
// verschiedene XOR-Summen (falls constant)
const xorCount = new Map();
for (const [key, cnt] of pairMap) xorCount.set(key & 0xFF, (xorCount.get(key & 0xFF) || 0) + cnt);
const top = [...xorCount.entries()].sort((p, q) => q[1] - p[1]).slice(0, 12);
console.log('--- XOR-Histogramm ---');
for (const [x, c] of top) console.log(`  XOR=0x${x.toString(16).padStart(2, '0')}  count=${c}`);
// Persistenz: Speichere die Mapping-Liste (fuer spaetere Studio)
function writeMap(fname) {
  const csv = ['eu_byte,jp_byte,count'];
  for (const [key, cnt] of entries) csv.push(`${key >> 8},${key & 0xFF},${cnt}`);
  fs.writeFileSync(path.join(ROOT, '_work', fname), csv.join('\n') + '\n');
}
writeMap('eu_jp_bytepairs.csv');
console.log('Histogramm gespeichert: _work/eu_jp_bytepairs.csv');
