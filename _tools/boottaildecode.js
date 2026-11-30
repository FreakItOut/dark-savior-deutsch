// boottaildecode.js — FR 0BOOT-Textzone @403505+ mit FR-Charcodecell-Map dekodieren
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const F = fr.readFile('0BOOT.BIN');

const T_OFF = 410212, T_LEN = 2656;
const tabF = new Array(T_LEN);
for (let i = 0; i < T_LEN; i++) tabF[i] = (F[T_OFF + i * 2] << 8) | F[T_OFF + i * 2 + 1];
// count unique & sample
const revE = new Map(), revL = new Map(); // BE16 und LE16 lookup
for (let i = 0; i < T_LEN; i++) {
  const v = tabF[i];
  if (v === 0) continue;
  if (!revE.has(v)) revE.set(v, i);
  if (!revL.has(((v >> 8) | (v << 8)) & 0xffff)) revL.set(((v >> 8) | (v << 8)) & 0xffff, i);
}
console.log('FR table: unique cells=' + revE.size);

function decode(b, st, en, rev, swap) {
  let out = '', hits = 0, miss = 0;
  for (let o = st; o + 1 < en && o < b.length; o += 2) {
    let v = b[o] | (b[o + 1] << 8);
    if (swap) v = ((v >> 8) | (v << 8)) & 0xffff;
    if (v === 0) { out += '·'; continue; }
    const i = rev.get(v);
    if (i === undefined) { out += '□'; miss++; }
    else { hits++; out += i >= 0x20 && i < 0x7f ? String.fromCharCode(i) : '<' + i.toString(16) + '>'; }
  }
  return { out, hits, miss };
}
const r1 = decode(F, 403505, 403505 + 1600, revL, false);
console.log('LE16-noSwap  hits=' + r1.hits + ' miss=' + r1.miss);
console.log(r1.out.slice(0, 500));
const r2 = decode(F, 403505, 403505 + 1600, revL, true);
console.log('LE16-swap    hits=' + r2.hits + ' miss=' + r2.miss);
console.log(r2.out.slice(0, 500));
const r3 = decode(F, 403505, 403505 + 1600, revE, false);
console.log('BE16 noSwap   hits=' + r3.hits + ' miss=' + r3.miss);
console.log(r3.out.slice(0, 500));
console.log('--- ohne  ·');
console.log(r2.out.replace(/·/g, '').slice(0, 300));
