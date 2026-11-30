// r483a.js — Byte-Reihenfolge pruefen: PROGRAM.004 im Buch-State (raw vs swapped)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = F.readFile('D_SAVIOR/PROGRAM.004');
const wlRaw = fs.readFileSync('_work/buch2_wraml.bin');
const wlSw = fs.readFileSync('_work/buch2_wraml_sw.bin');
const p4sw = Buffer.from(p4);
for (let i = 0; i + 1 < p4sw.length; i += 2) { const t = p4sw[i]; p4sw[i] = p4sw[i + 1]; p4sw[i + 1] = t; }
function probe(buf, tag) {
  let hits = 0, total = 0;
  const bases = new Map();
  for (let o = 0; o + 64 <= p4.length; o += 4096) {
    total++;
    const i = buf.indexOf(p4.slice(o, o + 64));
    if (i >= 0) { hits++; const b = i - o; bases.set(b, (bases.get(b) || 0) + 1); }
  }
  console.log(tag + ': ' + hits + '/' + total + ' Proben');
  for (const [b, n] of [...bases].sort((x, y) => y[1] - x[1]).slice(0, 3)) if (n >= 2) console.log('   Basis 0x' + (0x200000 + b).toString(16) + ' (' + n + ')');
}
probe(wlRaw, 'WL raw   vs P4');
probe(wlSw, 'WL swap  vs P4');
// auch: P4 mit gespiegelten Bytes (fuer dump) pruefen
probe2();
function probe2() {
  let hits = 0, total = 0;
  const bases = new Map();
  for (let o = 0; o + 64 <= p4sw.length; o += 4096) {
    total++;
    const i = wlRaw.indexOf(p4sw.slice(o, o + 64));
    if (i >= 0) { hits++; const b = i - o; bases.set(b, (bases.get(b) || 0) + 1); }
  }
  console.log('WL raw vs P4-swapped: ' + hits + '/' + total);
  for (const [b, n] of [...bases].sort((x, y) => y[1] - x[1]).slice(0, 3)) if (n >= 2) console.log('   Basis 0x' + (0x200000 + b).toString(16) + ' (' + n + ')');
}
