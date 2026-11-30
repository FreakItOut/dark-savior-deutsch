// r322a.js — Woerterbuch pruefen
const fs = require('fs');
const p = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const raw = fs.readFileSync(p);
console.log('erste Bytes: ' + [...raw.slice(0, 40)].map(x => x.toString(16)).join(' '));
const t = raw.toString('utf8');
const lines = t.split(/\r?\n/);
console.log('Zeile1: ' + JSON.stringify(lines[0]));
console.log('Zeilen: ' + lines.length);
for (const i of [1, 2, 3, 4, 5]) console.log('  ' + JSON.stringify(lines[i]));
console.log('enthaelt "fuer": ' + t.includes('fuer'));
console.log('enthaelt "Körper": ' + t.includes('Körper'));
console.log('enthaelt "für": ' + t.includes('für'));
