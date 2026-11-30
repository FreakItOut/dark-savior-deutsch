// cellmap.js — 0BOOT@410212-Tabelle (EU+FR) laden und FR-496-Cellcodes rückaufschlüsseln
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const T_OFF = 410212, T_LEN = 2656 * 2;
const A0 = eu.readFile('0BOOT.BIN'), F0 = fr.readFile('0BOOT.BIN');
/* Umgekehrte Map: cell -> codepoint (Index) */
function load(b) {
  const rev = new Map();
  for (let i = 0; i < 2656; i++) {
    const cell = (b[T_OFF + i * 2] << 8) | b[T_OFF + i * 2 + 1];
    if (!rev.has(cell)) rev.set(cell, i);
  }
  return rev;
}
const revE = load(A0), revF = load(F0);
console.log('EU rev-Map unique cells:', revE.size, ' FR:', revF.size);

// FR 496 Region als LE16-Stream lesen (page/lo-Paare)
const F6 = fr.readFile('D_SAVIOR/PROGRAM.496');
const A6 = eu.readFile('D_SAVIOR/PROGRAM.496');
const ST = 175761, EN = 198461;
function stream(b, st, en) {
  const seq = [];
  for (let o = st; o + 1 < en && o < b.length; o += 2) {
    const v = b[o] | (b[o + 1] << 8); // LE16
    seq.push(v);
  }
  return seq;
}
const fsE = stream(A6, ST, EN), fsF = stream(F6, ST, EN);
// Treffer in Tabelle? welcheINDICES?
function lookupCount(seq, rev, tag) {
  let hits = 0;
  const sample = [];
  for (const v of seq) {
    if (rev.has(v)) { hits++; if (sample.length < 30) sample.push(v.toString(16) + '→' + rev.get(v)); }
  }
  console.log(tag + ': cells in rev-map: ' + hits + '/' + seq.length + '  sample: ' + sample.slice(0, 12).join(' '));
  return sample;
}
const sE = lookupCount(fsE, revE, 'EU-496 cells');
const sF = lookupCount(fsF, revF, 'FR-496 cells');
// Auch null-Werte zählen
const nzE = fsE.filter(v => v !== 0).length, nzF = fsF.filter(v => v !== 0).length;
console.log('Nonzero pairs: EU ' + nzE + ', FR ' + nzF);
// Beide Tabellen selbst: erste 32 Einträge EU und FR (Index→cell)
const hex = (b, i) => ((b[T_OFF + i * 2] << 8) | b[T_OFF + i * 2 + 1]).toString(16).padStart(4, '0');
let e = 'EU[#][';
for (let i = 0; i < 24; i++) e += i.toString(16) + '=' + hex(A0, i) + ' ';
console.log(e + ']');
let f = 'FR[#][';
for (let i = 0; i < 24; i++) f += i.toString(16) + '=' + hex(F0, i) + ' ';
console.log(f + ']');
// Gleichheit EU vs FR Tabellen-Diffs?
let diff = 0;
for (let i = 0; i < 2656; i++) if (hex(A0, i) !== hex(F0, i)) diff++;
console.log('Table 0BOOT@410212 diff entries EU vs FR:', diff, '/2656');
