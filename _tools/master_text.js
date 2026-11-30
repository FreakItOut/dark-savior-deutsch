// master_text.js – Erzeugt die verbindliche Übersetzungsliste:
//   nur Slots mit FR-Spiegel ( echte Texte ) ODER kurze klare EN-Wörter, dedupliziert.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const dir = path.join(ROOT, '_work', 'alltext');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const rows = [];
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const e of arr) {
    if (e.isFr) rows.push({ file: e.file || f.replace(/\.json$/, ''), off: e.off, len: e.len, en: e.txt, fr: e.fr });
  }
}
// FR-Spiegel qualitätsfilter: FR muss "lesbar" sein (mind 3 Buchstaben UND mind 6 Zeichen)
const ok = rows.filter(r => r.fr && r.fr.length >= 6 && (r.fr.match(/[A-Za-z]/g) || []).length >= 4);
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.json'), JSON.stringify(ok, null, 2));
const md = [];
let last = '';
for (const r of ok) {
  if (r.file !== last) { md.push('\n## ' + r.file); last = r.file; }
  md.push(`@${r.off} (len ${r.len})  EN ${r.en.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
  md.push(`                 FR ${r.fr.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.md'), md.join('\n') + '\n');
console.log('Master-Paare:', ok.length);
