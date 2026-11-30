// rosetta.js — FR-Dialogzellen → Index → ASCII-Kandidaten (Rosetta-Test)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const T_OFF = 410212, T_LEN = 2656;
const F0 = fr.readFile('0BOOT.BIN'), A0 = eu.readFile('0BOOT.BIN');

// Vorwärtstabellen: index → cell (both discs)
const tabF = new Array(T_LEN), tabE = new Array(T_LEN);
for (let i = 0; i < T_LEN; i++) {
  tabF[i] = (F0[T_OFF + i * 2] << 8) | F0[T_OFF + i * 2 + 1];
  tabE[i] = (A0[T_OFF + i * 2] << 8) | A0[T_OFF + i * 2 + 1];
}
// Rev-maps ohne 0
const revF = new Map(), revE = new Map();
for (let i = 0; i < T_LEN; i++) { if (tabF[i] !== 0 && !revF.has(tabF[i])) revF.set(tabF[i], i); if (tabE[i] !== 0 && !revE.has(tabE[i])) revE.set(tabE[i], i); }

function decode(b, lab, st, en, rev, tab, align) {
  console.log('== ' + lab + ' ==');
  const vals = [];
  for (let o = st + align; o + 1 < en && o < b.length; o += 2) {
    const v = b[o] | (b[o + 1] << 8); // LE16
    vals.push(v);
  }
  let inMap = 0, misses = [];
  const idxs = [];
  for (const v of vals) {
    if (v === 0) { idxs.push(null); continue; }
    const i = rev.get(v);
    if (i === undefined) { idxs.push(undefined); if (misses.length < 12) misses.push(v.toString(16)); }
    else idxs.push(i), inMap++;
  }
  console.log('  mapped ' + inMap + '/' + vals.filter(v => v).length + '  misses: ' + misses.join(','));
  // Als String: index<0x80 → ASCII; sonst
  let str = '';
  for (const i of idxs) {
    if (i === null) str += '·';
    else if (i === undefined) str += '□';
    else if (i >= 0x20 && i < 0x7f) str += String.fromCharCode(i);
    else str += '<' + i.toString(16) + '>';
  }
  return str;
}

// FR 496 Region
const F6 = fr.readFile('D_SAVIOR/PROGRAM.496');
const s = decode(F6, 'FR 496 @175761..177800 (align0, LE16)', 175761, 177800, revF, tabF, 0);
console.log(s);
console.log(s.replace(/·/g, ''));
