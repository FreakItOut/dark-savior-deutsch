// ssfuzzy.js — Die Fuzzy-Suche: "Though" als ASCII-Teilfolge (1-3 B Gaps)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const NEEDLE = Buffer.from('Though', 'ascii');

function fuzzy(b, needle, maxGap) {
  const hits = [];
  for (let s = 0; s < b.length; s++) {
    if (b[s] !== needle[0]) continue;
    let pos = s, ok = true;
    for (let k = 1; k < needle.length; k++) {
      let found = -1;
      for (let g = 1; g <= maxGap && pos + g < b.length; g++) {
        if (b[pos + g] === needle[k]) { found = pos + g; break; }
      }
      if (found < 0) { ok = false; break; }
      pos = found;
    }
    if (ok) hits.push(s);
  }
  return hits;
}
const names = [];
for (let i = 0; i < 600; i++) names.push('PROGRAM.' + String(i).padStart(3, '0'));
let total = 0;
for (const nm of names) {
  let b;
  try { b = eu.readFile('D_SAVIOR/' + nm); } catch (e) { continue; }
  const hits = fuzzy(b, NEEDLE, 4);
  if (hits.length) {
    console.log(nm + ': ' + hits.length + ' Fuzzy-Treffer @' + hits.slice(0, 3).map(h => '0x' + h.toString(16)).join(','));
    for (const h of hits.slice(0, 2)) {
      console.log('   Kontext: ' + b.slice(h, h + 40).toString('latin1').replace(/[^\x20-\x7E]/g, '.'));
    }
    total += hits.length;
  }
}
console.log('GESAMT: ' + total);
