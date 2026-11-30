// r304a.js — Kleiner Pipeline-Test: alle 507 = "Test {e4}" bzw. Parametersatz
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TEST = process.argv[2] || 'Test {e4}';
const dePath = path.join(ROOT, '_work', 'de.txt');
const backup = path.join(ROOT, '_work', 'de_backup_umlaut.txt');
if (!fs.existsSync(backup)) throw new Error('Backup fehlt');
const orig = fs.readFileSync(backup, 'utf8');
const keys = Array.from({ length: 1024 }, (_, i) => '507/' + String(i).padStart(4, '0')).join(',');
fs.writeFileSync(dePath, orig + '\n' + keys + '=' + TEST.replace(/\n/g, '\\n') + '\n', 'utf8');
console.log('Testtext: ' + JSON.stringify(TEST));
