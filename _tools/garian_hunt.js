// garian_hunt.js — Garian-Muster-Cluster über die FR-eigenen Dateien (die Script-Zonen finden!)
// "Garian" = 6 Zeichen: Position 1 == Position 4 ('a'), Rest verschieden — charset-unabhängig!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

// Die FR-eigenen Dateien (die Kandidaten für die Dialog-Scripts!)
const FILES = ['D_SAVIOR/PROGRAM.004', 'D_SAVIOR/PROGRAM.011', 'D_SAVIOR/PROGRAM.024', 'D_SAVIOR/PROGRAM.030',
  'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.078', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.398',
  'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508',
  'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.517'];

for (const FILE of FILES) {
  let b;
  try { b = fr.readFile(FILE); } catch (e) { continue; }
  const hits = [];
  for (let i = 0; i + 6 <= b.length; i++) {
    const w = [b[i], b[i+1], b[i+2], b[i+3], b[i+4], b[i+5]];
    if (w[1] !== w[4]) continue;
    if (new Set(w).size !== 5) continue;
    if (w[1] < 0x20) continue; // 'a' kein Steuerzeichen
    hits.push(i);
  }
  if (!hits.length) { console.log(FILE + ': 0'); continue; }
  // Cluster: Hits < 400 B auseinander = zusammen
  const clusters = [];
  for (const h of hits) {
    const last = clusters[clusters.length - 1];
    if (last && h - last.end < 400) { last.end = h; last.n++; }
    else clusters.push({ start: h, end: h, n: 1 });
  }
  clusters.sort((a, b2) => b2.n - a.n);
  const topStr = clusters.slice(0, 4).map(c => '@' + c.start + ' x' + c.n).join('  ');
  console.log(FILE + ': hits=' + hits.length + '  cluster-top: ' + topStr);
}
