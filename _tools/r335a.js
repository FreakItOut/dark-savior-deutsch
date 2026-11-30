// r335a.js — Codepoints der Restfaelle pruefen
const fs = require('fs');
const txt = fs.readFileSync('_work/de.txt', 'utf8');
for (const pat of ['grösste', 'größte', 'gegrüsst', 'planmässig']) {
  let i = txt.indexOf(pat);
  console.log(pat + ' gefunden: ' + (i >= 0));
}
// alle Vorkommen von "gr" + 2 Zeichen + "sste"
const re = /gr[\s\S]{1,3}sste/g;
let m;
while ((m = re.exec(txt))) {
  const w = m[0];
  console.log('  Treffer: ' + JSON.stringify(w) + '  Codes: ' + [...w].map((c) => c.codePointAt(0).toString(16)).join(' '));
}
