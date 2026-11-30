// map496.js — Strukturkarte von PROGRAM.496 (EU und FR) im Diff-Bereich KB165..200:
// je 1-KB-Block: Null-Anteil, High-Byte-Anteil, Wiederholungsrate → Klassifikation
// (LEER / TABELLE / TEXT? / GEMISCHT). Ziel: die Text-Cluster positionieren.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.496');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('D_SAVIOR/PROGRAM.496');
console.log('file : BLK  CLASSEUR   zero%  high%  rep%  top3-Bytes');
for (let kb = 160; kb * 1024 < Math.min(eu.length, fr.length); kb++) {
  const s = kb * 1024, e = Math.min(s + 1024, eu.length);
  const h = new Array(256).fill(0);
  for (let i = s; i < e; i++) h[eu[i]]++;
  const total = e - s;
  const zero = h[0] / total, high = h.slice(0x80).reduce((a, v) => a + v, 0) / total;
  // Wiederholungsrate: Anteil Bytes gleich Vorgaenger
  let rep = 0;
  for (let i = s + 1; i < e; i++) if (eu[i] === eu[i - 1]) rep++;
  rep /= total;
  const top = [...h.keys()].sort((a, b) => h[b] - h[a]).slice(0, 3).map(k => k.toString(16) + '(' + h[k] + ')').join(',');
  let cls = 'GEMISCHT';
  if (zero > 0.85) cls = 'LEER';
  else if (zero > 0.35 && rep > 0.15) cls = 'TABELLE';
  else if (rep > 0.30) cls = 'REPETITIV(Tiles?)';
  else if (zero < 0.10 && high > 0.55) cls = 'CODE?';
  const mark = (kb >= 171 && kb <= 193) ? ' <-- FR-DIFFBEREICH' : '';
  console.log(`496  ${String(kb).padStart(3)}  ${cls.padEnd(16)} ${(zero * 100).toFixed(0).padStart(3)}%  ${(high * 100).toFixed(0).padStart(3)}%  ${(rep * 100).toFixed(0).padStart(3)}%  ${top}${mark}`);
}
