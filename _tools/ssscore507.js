// ssscore507.js — Die Bytecode-Dichte pro 256-B-Fenster: wo sind die Dialoge?
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

const W = 256;
const scores = [];
for (let o = 0; o + W <= E.length; o += W) {
  let recs = 0, ctl = 0;
  for (let i = o; i < o + W - 1; i++) {
    const b = E[i], n = E[i + 1];
    if ((b === 0x20 || b === 0x41 || b === 0x01) && n <= 0x40) recs++;
    if (b === 0x2F) ctl++;
  }
  scores.push({ o, recs, ctl, score: recs + ctl * 0.5 });
}
scores.sort((a, b) => b.score - a.score);
console.log('=== Die Top-15 Fenster (Bytecode-Dichte) ===');
for (const s of scores.slice(0, 15)) console.log('@0x' + s.o.toString(16) + ': recs=' + s.recs + ' ctl=' + s.ctl + ' score=' + s.score);

// Den Top-Bereich im Detail: die Zeichen-Codes
const top = scores[0].o;
console.log('\n=== Das Top-Fenster @0x' + top.toString(16) + ' (die Zeichen-Codes) ===');
let txt = '';
for (let i = top; i < top + W; i++) {
  const b = E[i], n = E[i + 1];
  if ((b === 0x20 || b === 0x41 || b === 0x01) && n <= 0x40) {
    txt += '[' + n.toString(16).padStart(2, '0') + ']';
    if (n === 0x20 || n === 0x00) txt += ' ';
    i++;
  } else if (b === 0x2F) txt += '{2F:' + E[i + 1].toString(16) + ' ' + E[i + 2].toString(16) + ' ' + E[i + 3].toString(16) + '}';
}
console.log(txt.slice(0, 900));
