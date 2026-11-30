// jp_compare.js - Vergleicht JP- vs EU-Dateiliste: Groesse + Position je Datei.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const eu = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const jp = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_jp.json'), 'utf8'));
const euMap = Object.fromEntries(eu.map(f => [f.file, f]));
let diffs = [];
for (const jf of jp) {
  const ef = euMap[jf.file];
  if (!ef) { diffs.push({ file: jf.file, note: 'EU fehlt' }); continue; }
  if (jf.size !== ef.size) diffs.push({ file: jf.file, jpSize: jf.size, euSize: ef.size, d: jf.size - ef.size });
}
console.log('Dateien mit Groessendiff (JP vs EU):', diffs.length);
// die groessten 40 Groessendifferenzen anzeigen
diffs.sort((a, b) => Math.abs((b.d ?? 0)) - Math.abs((a.d ?? 0)));
for (const d of diffs.slice(0, 40)) {
  console.log(`${d.file.padEnd(24)} JP=${String(d.jpSize).padStart(8)} EU=${String(d.euSize).padStart(8)} Δ=${d.d}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'jp_size_diffs.json'), JSON.stringify(diffs, null, 2));
