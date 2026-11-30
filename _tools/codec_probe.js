// codec_probe.js - Statistische Analyse: (EU-Byte -> FR-Byte) Paare an denselben Offsets
// in allen FR-geaenderten Dateien. Wenn ein kuartales Byte-Mapping existiert
// (z.B. XOR-Konstante, Nibble-Swap, Bitrotation, Substitutionstabelle), sieht man das hier.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const isoDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const isoFr = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_fr.json'), 'utf8'));
const extDe = Object.fromEntries(isoDe.map(f => [f.file, f.extent]));
const extFr = Object.fromEntries(isoFr.map(f => [f.file, f.extent]));

function bytePairs(label) {
  const a = euFsm.readFile(label), b = frFsm.readFile(label);
  const n = Math.min(a.length, b.length);
  const pairs = new Map(); // key eu<<16|fr -> count
  let runStart = -1, runLen = 0, runs = [];
  for (let i = 0; i < n; i++) {
    if (a[i] === b[i]) { if (runLen > 0) { runs.push([runStart, runLen]); runLen = 0; } continue; }
    if (runLen === 0) runStart = i;
    runLen++;
    const eu = a[i], fr = b[i];
    const key = (eu << 8) | fr;
    pairs.set(key, (pairs.get(key) || 0) + 1);
  }
  if (runLen > 0) runs.push([runStart, runLen]);
  return { pairs, runs, aLen: a.length, bLen: b.length };
}

// Globale Stats ueber alle geaenderten Dateien
const stats = new Map();
let files = 0, equalLen = 0, diffLen = 0, changedBytes = 0;
for (const [label, _lbas] of Object.entries(sectorDiff.map)) {
  if (!(label.startsWith('D_SAVIOR') || label === '0BOOT.BIN')) continue;
  let r;
  try { r = bytePairs(label); } catch (e) { continue; }
  files++;
  if (r.aLen === r.bLen) equalLen++; else diffLen++;
  for (const [key, cnt] of r.pairs) {
    stats.set(key, (stats.get(key) || 0) + cnt);
  }
  changedBytes += [...r.pairs.values()].reduce((s, v) => s + v, 0);
}
console.log('Dateien:', files, 'gleich laenge:', equalLen, 'unterschiedl. laenge:', diffLen, 'geaenderte Bytes:', changedBytes);

// Top Paare
const sorted = [...stats.entries()].sort((p, q) => q[1] - p[1]);
console.log('--- Top 60 (EU -> FR) Paare ---');
for (const [key, cnt] of sorted.slice(0, 60)) {
  const eu = key >> 8, fr = key & 0xFF;
  const hex = v => v.toString(16).padStart(2, '0').toUpperCase();
  const ch = v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
  console.log(`  ${hex(eu)}(${ch(eu)}) -> ${hex(fr)}(${ch(fr)})  x${cnt}   XOR=${hex(eu ^ fr)}`);
}
// Suche nach konsistentem XOR
const xorCount = new Map();
for (const [key, cnt] of stats) xorCount.set(key & 0xFF, (xorCount.get(key & 0xFF) || 0) + cnt);
const xorTop = [...xorCount.entries()].sort((p, q) => q[1] - p[1]).slice(0, 15);
console.log('--- Top XOR-Konstanten ---');
for (const [x, c] of xorTop) console.log(`  XOR=0x${x.toString(16).padStart(2, '0').toUpperCase()}  bytes=${c}`);
// Suche nach 'Nibble-Swap'-Signaturen
const swapMatches = [];
for (const [key, cnt] of stats) {
  const eu = key >> 8, fr = key & 0xFF;
  if (((eu & 0xF) << 4 | (eu >> 4)) === fr) swapMatches.push([eu, fr, cnt]);
}
const swapSum = swapMatches.reduce((s, m) => s + m[2], 0);
console.log('--- Nibble-Swap Paare:', swapMatches.length, 'bytes:', swapSum);
// Suche nach Bit-Reversal
function rev8(b) { let r = 0; for (let i = 0; i < 8; i++) { r = (r << 1) | (b & 1); b >>= 1; } return r; }
const revMatches = [];
for (const [key, cnt] of stats) {
  const eu = key >> 8, fr = key & 0xFF;
  if (rev8(eu) === fr) revMatches.push([eu, fr, cnt]);
}
const revSum = revMatches.reduce((s, m) => s + m[2], 0);
console.log('--- Bit-Reversal Paare:', revMatches.length, 'bytes:', revSum);
