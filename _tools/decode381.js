// decode381.js — Historisch: Dekodiert PROGRAM.381 als BE16-Glyph-Token-Stream
// via INVERSION der 0BOOT-Tabelle (charcode→glyph ⇒ glyph→charcode).
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const boot = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const TSTART = 410213, TCOUNT = 2656;
const tab = [];
for (let i = 0; i < TCOUNT; i++) tab.push(boot[TSTART + i * 2] | (boot[TSTART + i * 2 + 1] << 8));
// Inverse: glyph -> Liste von Indizes
const inv = new Map();
for (let i = 0; i < TCOUNT; i++) {
  const g = tab[i];
  if (!inv.has(g)) inv.set(g, []);
  inv.get(g).push(i);
}
const ch = code => (code >= 32 && code < 127) ? String.fromCharCode(code) : '[' + code.toString(16).padStart(2, '0') + ']';

const f381 = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.381');
console.log('== PROGRAM.381 als BE16-Token dekodiert via 0BOOT-Inverse ==');
for (let o = 0; o < 400; o += 2) {
  const tok = (f381[o] << 8) | f381[o + 1];
  const cand = inv.get(tok);
  const rep = cand ? cand.map(c => ch(c)).join('|') : '×';
  if (o % 2 === 0) console.log(`@${o} 0x${tok.toString(16).padStart(4, '0')} → ${rep}`);
}
