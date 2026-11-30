// r280a.js — RAM nach Caesar-verschobenen Woertern absuchen (Differenzmuster)
const fs = require('fs');
const sw = fs.readFileSync('_work/ss5_othr_swapped.bin');
function findWord(buf, word, tag) {
  const w = [...word].map(c => c.charCodeAt(0));
  const hits = [];
  for (let i = 0; i + w.length <= buf.length; i++) {
    let ok = true;
    for (let k = 1; k < w.length; k++) {
      // Differenz modulo 256 pruefen (erlaubt konstante Verschiebung)
      if (((buf[i + k] - buf[i + k - 1] + 256) & 0xFF) !== ((w[k] - w[k - 1] + 256) & 0xFF)) { ok = false; break; }
    }
    if (ok) {
      // Grobe Plausibilitaet: keine Steuerzeichen
      let good = true;
      for (let k = 0; k < w.length; k++) { const b = buf[i + k]; if (b < 0x20) { good = false; break; } }
      if (good) hits.push(i);
    }
    if (hits.length > 8) break;
  }
  console.log(tag + ' "' + word + '" (verschoben): ' + (hits.length ? hits.slice(0, 8).map(o => '0x' + o.toString(16)).join(', ') : 'nichts'));
  return hits;
}
for (const w of ['Rose', 'flower', 'Lavian', 'Mysterious']) findWord(sw, w, 'RAM');
