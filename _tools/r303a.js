// r303a.js — Testtext-Parsing pruefen
const fs = require('fs');
const { fromText } = require('./text.js');
const TEST = [
  'A {e4}{f6}{fc}{df} {c4}{d6}{dc} B',
  'C {5b}{5c}{5d}{5e}{5f}{60} D {7b}{7c}{7d}{7e}',
  'E {84}{85}{86}{87}{88}{89}{8a}{8b}{8c}{8d}{8e}{8f} F',
].join('\n');
const de = fs.readFileSync('_work/de_backup_umlaut.txt', 'utf8');
const keys = Array.from({ length: 1024 }, (_, i) => '507/' + String(i).padStart(4, '0')).join(',');
const txt = de + '\n' + keys + '=' + TEST.replace(/\n/g, '\\n') + '\n';
const map = new Map();
for (const line of txt.split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const m = line.match(/^([\d,\/]+)=(.*)$/);
  if (!m) continue;
  const v = m[2].replace(/\\n/g, '\n');
  for (const k of m[1].split(',')) {
    const mm = k.match(/^(\d{3})\/(\d{4})$/);
    if (mm) map.set(mm[1] + ':' + parseInt(mm[2], 10), v);
  }
}
const t = map.get('507:0');
console.log('Text: ' + JSON.stringify(t));
const syms = fromText(t);
console.log('Symbole: ' + syms.length);
console.log(syms.map(x => x.toString(16)).join(' '));
