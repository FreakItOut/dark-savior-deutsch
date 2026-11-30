// r307a.js — Umlaut-Test: NUR Kapitel 1 durch den Prueftext ersetzen
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TEST = process.argv[2] || 'A {5b}{5c}{5d}{5e}{5f}{60} B\nC {7b}{7c}{7d}{7e} D\nE {2d} {2b} {3f} {38} F';
const dePath = path.join(ROOT, '_work', 'de.txt');
const keys = Array.from({ length: 1024 }, (_, i) => '507/' + String(i).padStart(4, '0')).join(',');
fs.writeFileSync(dePath, '# Umlaut-Test: nur Kapitel 1\n' + keys + '=' + TEST.replace(/\n/g, '\\n') + '\n', 'utf8');
console.log('de.txt auf Testtext reduziert.');
