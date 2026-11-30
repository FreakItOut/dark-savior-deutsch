// r719a.js — Menue-Texte im Buch (507/0005,0008,0009,0010) kurz umbrechen
const fs = require('fs');
const p = '_work/de.txt';
const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
const NEW = {
  '507/0005': '{0d}Erhöhe\\nmax. LP um\\n{22}{21}\\nfür {09}\\nPunkte',
  '507/0008': '{0d}Um {22}{21} LP zu\\nerhöhen:\\n{09}\\nPunkte\\nnötig.',
  '507/0009': '{0d}Max. LP\\nkann nicht\\nweiter\\nerhöht\\nwerden.',
  '507/0010': '{0d}{26}{21} LP\\nzurück.\\nJetzt nicht\\nnötig.',
};
let n = 0;
const out = lines.map((l) => {
  const m = l.match(/^([\d,\/]+)=/);
  if (m && NEW[m[1]]) { n++; return m[1] + '=' + NEW[m[1]]; }
  return l;
});
fs.writeFileSync(p, out.join('\n'), 'utf8');
console.log('Ersetzt: ' + n);
for (const k of Object.keys(NEW)) {
  const t = NEW[k].replace(/^\{0d\}/, '');
  const lens = t.split('\\n').map((s) => s.length);
  console.log(k + '  Zeilen: ' + lens.join('/') + '  ' + JSON.stringify(t));
}
