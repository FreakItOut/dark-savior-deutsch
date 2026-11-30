// r325a.js — Konvertierung validieren: verdaechtige Faelle finden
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
const map = fs.readFileSync('_work/umlaut_map.txt', 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split(' = '));
const suspicious = [];
const unknown = [];
for (const [a, b] of map) {
  if (a === b) continue;
  const la = a.toLowerCase(), lb = b.toLowerCase();
  if (dict.has(lb)) continue;
  if (dict.has(la)) suspicious.push([a, b]);
  else unknown.push([a, b]);
}
console.log('Verdaechtig (Original im Woerterbuch, Konvertierung nicht): ' + suspicious.length);
for (const [a, b] of suspicious) console.log('  ' + a + ' -> ' + b);
console.log('\nUnbekannt (beide nicht im Woerterbuch): ' + unknown.length);
for (const [a, b] of unknown.slice(0, 120)) console.log('  ' + a + ' -> ' + b);
