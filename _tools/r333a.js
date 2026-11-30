// r333a.js — ss-Kandidaten im Text pruefen (Woerterbuch-Test)
const fs = require('fs');
const DIC = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const dict = new Set();
{
  const lines = fs.readFileSync(DIC, 'latin1').split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    let w = lines[i].trim();
    if (!w || w.startsWith('#')) continue;
    const s = w.indexOf('/');
    if (s >= 0) w = w.slice(0, s);
    if (w) dict.add(w.toLowerCase());
  }
}
const txt = fs.readFileSync('_work/de.txt', 'utf8');
const words = new Set((txt.match(/[A-Za-zäöüßÄÖÜ]*ss[A-Za-zäöüßÄÖÜ]*/g) || []));
const rows = [];
for (const w of words) {
  const sharp = w.replace(/ss/g, 'ß');
  const lw = w.toLowerCase(), ls = sharp.toLowerCase();
  const a = dict.has(lw), b = dict.has(ls);
  rows.push({ w, sharp, a, b, verdict: b && !a ? 'SS->ß?' : (a && !b ? 'bleibt ss' : (a && b ? 'beide' : 'unbekannt')) });
}
rows.sort((x, y) => (x.verdict + x.w).localeCompare(y.verdict + y.w));
console.log('ss-Woerter: ' + rows.length);
let cur = '';
for (const r of rows) {
  if (r.verdict !== cur) { cur = r.verdict; console.log('\n== ' + cur); }
  console.log('  ' + r.w.padEnd(22) + ' -> ' + r.sharp.padEnd(22) + (r.a ? ' [ss ok]' : ' [ss nein]') + (r.b ? ' [ß ok]' : ' [ß nein]'));
}
