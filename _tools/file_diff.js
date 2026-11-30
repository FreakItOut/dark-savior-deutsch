// file_diff.js – Vergleich zweier Dateien BINÄR zwischen Original-DE-Track und FR-Track
// Anwendung: node file_diff.js D_SAVIOR/PROGRAM.400
// Gibt die geänderten Bereiche aus: mit Lebenslage (vorher/nachher) und Kontext.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');

const ROOT = path.resolve(__dirname, '..');

function hexDump(buf, base, len) {
  let out = '';
  for (let i = 0; i < len; i += 16) {
    const line = buf.slice(base + i, base + Math.min(i + 16, len));
    const hex = [...line].map(b => b.toString(16).padStart(2, '0')).join(' ').padEnd(47);
    const ascii = [...line].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : (b >= 128 ? '·' : '.')).join('');
    out += `   ${base + i}  ${hex}  ${ascii}\n`;
  }
  return out;
}

const file = process.argv[2];
if (!file) { console.log('Aufruf: node file_diff.js D_SAVIOR/PROGRAM.400'); process.exit(1); }

const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const a = makeFsm(deBin).readFile(file);
const b = makeFsm(frBin).readFile(file);
console.log(`${file}: DE ${a.length} Bytes, FR ${b.length} Bytes (Delta ${b.length - a.length})`);

const n = Math.max(a.length, b.length);
let segStart = -1, segLen = 0;
let segments = [];
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) {
    if (segStart < 0) { segStart = i; segLen = 1; } else { segLen++; }
  } else if (segStart >= 0) {
    segments.push({ start: segStart, len: segLen });
    segStart = -1; segLen = 0;
  }
}
if (segStart >= 0) segments.push({ start: segStart, len: segLen });
// Segmente zusammenfassen, wenn der Abstand < 16 Bytes
const merged = [];
for (const s of segments) {
  const last = merged[merged.length - 1];
  if (last && s.start - (last.start + last.len) < 16) last.len = s.start + s.len - last.start;
  else merged.push({ ...s });
}

console.log('Unterschiedliche Bereiche (merge < 16 Bytes):', merged.length);
const MAXSHOW = parseInt(process.argv[3] || '12', 10);
merged.slice(0, MAXSHOW).forEach(s => {
  console.log(`\n--- Offset ${s.start}, Länge ${s.len} ---`);
  const ctxStart = Math.max(0, s.start - 16);
  const ctxEnd = Math.min(b.length, s.start + s.len + 16);
  const outLen = Math.max(s.len, Math.min(b.length - ctxStart, s.start + s.len + 16 - ctxStart));
  console.log('  FR-Kontext:');
  console.log(hexDump(b, ctxStart, ctxEnd - ctxStart));
  console.log('  DE-Original:');
  console.log(hexDump(a, ctxStart, Math.min(a.length - ctxStart, ctxEnd - ctxStart)));
});
if (merged.length > MAXSHOW) console.log(`... noch ${merged.length - MAXSHOW} Bereiche (Argument 3 erhöhen zum Ansehen)`);
