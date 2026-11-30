// r285a.js — Glyphcode-Text in 496 ueber Wiederholungsmuster bekannter Woerter finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');

function pattern(word) {
  const m = new Map(); const p = [];
  for (const c of word) { if (!m.has(c)) m.set(c, m.size); p.push(m.get(c)); }
  return p;
}
function matchAt(vals, i, pat) {
  const m = new Map(); const rm = new Map();
  for (let k = 0; k < pat.length; k++) {
    const v = vals[i + k];
    if (v === undefined) return false;
    if (m.has(pat[k])) { if (m.get(pat[k]) !== v) return false; }
    else { if (rm.has(v) && rm.get(v) !== pat[k]) return false; m.set(pat[k], v); rm.set(v, pat[k]); }
  }
  return true;
}
const words = ['Mysterious', 'flower', 'which', 'Lavian', 'blooms', 'Blue', 'Rose'];
for (const w of words) {
  const pat = pattern(w);
  const hits = [];
  for (let start = 0x2a000; start < d.length - w.length * 2; start += 2) {
    const vals = [];
    for (let k = 0; k < w.length; k++) vals.push(d.readUInt16BE(start + k * 2));
    if (matchAt(vals, 0, pat)) hits.push(start);
  }
  console.log('"' + w + '" (Muster ' + pat.join(',') + '): ' + (hits.length ? hits.slice(0, 6).map(x => '0x' + x.toString(16)).join(', ') : 'nichts'));
}
