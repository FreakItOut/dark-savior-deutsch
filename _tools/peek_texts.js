// peek_texts.js — Erstblick auf die kleinen FR-betroffenen Textkandidaten:
// 514, 515, 240, 125, 307, 281 — je Head-Dump EU + Struktur-Werte (Byte-Klassen-Stat).
// Wenn Klartext/lesbares Muster: Codec hierher.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const FILES = ['D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.240', 'D_SAVIOR/PROGRAM.241', 'D_SAVIOR/PROGRAM.307', 'D_SAVIOR/PROGRAM.125', 'D_SAVIOR/PROGRAM.279'];
function dump(buf, off, n, label) {
  console.log(`-- ${label} @${off} --`);
  for (let i = 0; i < n; i += 16) {
    const b = buf.slice(off + i, off + i + 16);
    const h = [...b].map(v => v.toString(16).padStart(2, '0')).join(' ');
    const a = [...b].map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    console.log(String(off + i).padStart(7), h.padEnd(48), ' ', a);
  }
}
for (const f of FILES) {
  let eu, jp;
  try { eu = euFsm.readFile(f); } catch (e) { continue; }
  try { jp = jpFsm.readFile(f); } catch (err) { }
  console.log(`\n==== ${f}  EU=${eu.length} JP=${jp ? jp.length : '-'} ====`);
  dump(eu, 0, 64, 'EU head');
  // Klassenstatistik
  const zero = [...eu].filter(v => v === 0).length / eu.length;
  const low = [...eu].filter(v => v > 0 && v < 0x80).length / eu.length;
  const high = [...eu].filter(v => v >= 0x80).length / eu.length;
  console.log(`EU-Stat: zero=${(zero * 100).toFixed(0)}% low=${(low * 100).toFixed(0)}% high=${(high * 100).toFixed(0)}%`);
  if (jp) {
    const firstDiff = (() => { const n = Math.min(eu.length, jp.length); for (let i = 0; i < n; i++) if (eu[i] !== jp[i]) return i; return -1; })();
    console.log(`Erster EU↔JP-Diff @${firstDiff}`);
    if (firstDiff >= 0) dump(eu, firstDiff & ~15, 48, 'EU firstdiff');
    if (firstDiff >= 0) dump(jp, firstDiff & ~15, 48, 'JP firstdiff');
  }
}
