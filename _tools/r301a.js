// r301a.js — Umlaut-Testdisc vorbereiten: alle 507-Eintraege = Kandidaten-Codes
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const TEST = [
  'A {e4}{f6}{fc}{df} {c4}{d6}{dc} B',
  'C {5b}{5c}{5d}{5e}{5f}{60} D {7b}{7c}{7d}{7e}',
  'E {84}{85}{86}{87}{88}{89}{8a}{8b}{8c}{8d}{8e}{8f} F',
].join('\n');

const dePath = path.join(ROOT, '_work', 'de.txt');
const backup = path.join(ROOT, '_work', 'de_backup_umlaut.txt');
if (!fs.existsSync(backup)) fs.copyFileSync(dePath, backup);
const orig = fs.readFileSync(backup, 'utf8');
const keys = Array.from({ length: 1024 }, (_, i) => '507/' + String(i).padStart(4, '0')).join(',');
fs.writeFileSync(dePath, orig + '\n' + keys + '=' + TEST.replace(/\n/g, '\\n') + '\n', 'utf8');
console.log('de.txt: 1024 x 507 mit Testtext (Backup: ' + backup + ')');
