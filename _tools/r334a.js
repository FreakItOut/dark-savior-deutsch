// r334a.js — Woerterbuch-Abfragen zu Einzelfaellen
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
const test = ['grösste', 'größte', 'gross', 'grossartig', 'gegrüsst', 'gegrüßt', 'planmässig', 'planmäßig',
  'grössten', 'grösster', 'grösstes', 'grösser', 'grösseres', 'größer', 'größeres'];
for (const w of test) console.log(w.padEnd(14) + ' ' + dict.has(w));
// Welche Woerter im Text haben ss, aber das Woerterbuch kennt nur die ß-Form?
const txt = fs.readFileSync('_work/de.txt', 'utf8');
const words = new Set((txt.match(/[A-Za-zäöüßÄÖÜ]*ss[A-Za-zäöüßÄÖÜ]*/g) || []));
const miss = [];
for (const w of words) {
  const lw = w.toLowerCase();
  if (dict.has(lw)) continue;
  const sharp = w.replace(/ss/g, 'ß').toLowerCase();
  if (dict.has(sharp)) miss.push(w + ' -> ' + w.replace(/ss/g, 'ß'));
}
console.log('\nSollte ß sein (Woerterbuch): ' + miss.length);
for (const m of miss) console.log('  ' + m);
