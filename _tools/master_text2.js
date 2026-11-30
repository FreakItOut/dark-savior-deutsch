// master_text2.js – Masterliste mit Vokaldichte-Heuristik (EN und FR).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const dir = path.join(ROOT, '_work', 'alltext');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

function vokal(s) {
  const L = (s.match(/[A-Za-z]/g) || []).length;
  if (L < 4) return false;
  const v = (s.match(/[aeiouyAEIOUY]/g) || []).length;
  return v / L >= 0.25;
}

const rows = [];
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const name = f.replace(/\.json$/, '');
  for (const e of arr) {
    const enOk = vokal(e.txt);
    const frOk = e.fr ? vokal(e.fr) : false;
    if (enOk || frOk) rows.push({ file: name, off: e.off, len: e.len, en: e.txt, fr: e.fr, enOk, frOk });
  }
}
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.json'), JSON.stringify(rows, null, 2));
const md = [];
let last = '';
for (const r of rows) {
  if (r.file !== last) { md.push('\n## ' + r.file); last = r.file; }
  md.push(`@${r.off} (len ${r.len}) ${r.enOk ? '' : '~'}EN ${r.en.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
  md.push(`                 ${r.frOk ? '' : '~'}FR ${r.fr ? r.fr.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0')) : '(unverändert)'}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.md'), md.join('\n') + '\n');
console.log('Kandidaten:', rows.length, '| davon EN-vokalisch:', rows.filter(r => r.enOk).length);
