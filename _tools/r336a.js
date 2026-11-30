// r336a.js — letzte ß-Korrekturen im Text (Woerterbuch sagt ß-Form)
const fs = require('fs');
const P = '_work/de.txt';
let txt = fs.readFileSync(P, 'utf8');
const FIX = [
  [/grösste/g, 'größte'],
  [/Grösste/g, 'Größte'],
  [/grössten/g, 'größten'],
  [/grösster/g, 'größter'],
  [/grösstes/g, 'größtes'],
  [/grösser/g, 'größer'],
  [/grössere/g, 'größere'],
  [/grösserem/g, 'größerem'],
  [/grösseren/g, 'größeren'],
  [/grösseres/g, 'größeres'],
  [/gegrüsst/g, 'gegrüßt'],
  [/planmässig/g, 'planmäßig'],
];
for (const [re, rep] of FIX) {
  const n = (txt.match(re) || []).length;
  if (n) { txt = txt.replace(re, rep); console.log(re.source + ' -> ' + rep + ': ' + n); }
}
fs.writeFileSync(P, txt, 'utf8');
