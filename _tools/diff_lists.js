// diff_lists.js – Vergleich der Dateilisten DE vs FR: welche Dateien sind geändert?
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const de = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const fr = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_fr.json'), 'utf8'));

const deMap = new Map(de.map(e => [e.file, e]));
const frMap = new Map(fr.map(e => [e.file, e]));

const byDir = {};
let changed = 0;
for (const [name, a] of deMap) {
  const b = frMap.get(name);
  if (!b) { console.log('Nur in DE:', name); continue; }
  if (a.extent !== b.extent || a.size !== b.size) {
    changed++;
    const dir = name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : '(root)';
    byDir[dir] = (byDir[dir] || 0) + 1;
    console.log(`GEÄNDERT  ${name.padEnd(28)}  DE LBA ${String(a.extent).padEnd(10)} Gr ${String(a.size).padEnd(9)}  ->  FR LBA ${String(b.extent).padEnd(10)} Gr ${b.size}  (${b.size - a.size >= 0 ? '+' : ''}${b.size - a.size})`);
  }
}
console.log('\nGeänderte Dateien:', changed);
console.log('Nach Ordner:', JSON.stringify(byDir, null, 2));
