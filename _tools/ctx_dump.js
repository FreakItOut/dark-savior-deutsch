// ctx_dump.js – DE/FR-Nutzdaten-Dump für eine Datei, geänderte Sektoren mit Kontext
const fs = require('fs');
const path = require('path');
const { makeFsm, PAY, DATAOFF } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));

const prog = process.argv[2];
const maxShow = parseInt(process.argv[3] || '6', 10);
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const a = deFsm.readFile('D_SAVIOR/' + prog);
const b = frFsm.readFile('D_SAVIOR/' + prog);
console.log(`${prog}: DE ${a.length}B vs FR ${b.length}B`);

function st(buf, o, n, label) {
  let out = `  ${label} @${o}:`;
  for (let i = 0; i < n; i += 16) {
    const line = buf.slice(o + i, o + Math.min(i + 16, buf.length));
    const hex = [...line].map(x => x.toString(16).padStart(2, '0')).join(' ').padEnd(47);
    const asc = [...line].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : (x >= 128 ? '·' : '.')).join('');
    out += `\n    ${hex}  ${asc}`;
  }
  return out;
}

const n = Math.min(a.length, b.length);
const diffs = [];
let inSeg = false, segStart = 0, idle = 0;
for (let i = 0; i < n; i++) {
  if (a[i] !== b[i]) {
    if (!inSeg) { inSeg = true; segStart = i; idle = 0; }
    else idle = 0;
  } else if (inSeg) {
    idle++;
    if (idle >= 8) { diffs.push({ start: segStart, len: i - idle + 1 - segStart - idle + 1 }); inSeg = false; }
  }
}
if (inSeg) diffs.push({ start: segStart, len: n - segStart });

// merge艾伦 close
const merged = [];
for (const d of diffs) {
  const last = merged[merged.length - 1];
  if (last && d.start - (last.start + last.len) <= 8) last.len = d.start + d.len - last.start;
  else merged.push({ ...d });
}
console.log('Differenz-Segmente:', merged.length, 'gesamte Differenzbytes:', merged.reduce((s, d) => s + d.len, 0));
merged.slice(0, maxShow).forEach(d => {
  console.log(`\n--- Länge ${d.len} @${d.start} ---`);
  console.log(st(b, Math.max(0, d.start - 8), d.len + 24, 'FR'));
  console.log(st(a, Math.max(0, d.start - 8), d.len + 24, 'DE'));
});
