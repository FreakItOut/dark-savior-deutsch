// pairs_clean.js – Filtert alle _work/pairs/*.md auf echte ASCII-TextPaare (keine Grafikrauschen).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const dir = path.join(ROOT, '_work', 'pairs');
const out = [];
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.md')) continue;
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  for (let i = 0; i < lines.length; i += 2) {
    if (!lines[i] || !lines[i + 1]) continue;
    const en = lines[i], fr = lines[i + 1];
    const mEn = en.match(/^@(\d+) \(len (\d+)\) EN (.*)$/);
    const mFr = fr.match(/^\s*FR (.*)$/);
    if (!mEn || !mFr) continue;
    const [, off, len, enTxt] = mEn, frTxt = mFr[1];
    // 'lesbar': nur druckbare ASCII-Zeichen (Space..~) + \\x-Steuerbytes (0xFE/0xFF erkannt)
    const isText = s => /^[ -~]*(\\x[0-9a-f]{2})*$/.test(s) && (s.match(/[A-Za-z]/g) || []).length >= 4;
    if (isText(enTxt) || isText(frTxt)) {
      out.push({ file: f.replace(/\.md$/, ''), off: +off, len: +len, en: enTxt.replace(/\\x00/g, '\u0000').replace(/\\x[0-9a-f]{2}/g, m => m), fr: frTxt });
    }
  }
}
fs.writeFileSync(path.join(ROOT, '_work', 'pairs_clean.json'), JSON.stringify(out, null, 2));
// Markdown-Summary nach Datei
let last = '';
const md = [];
for (const p of out) {
  if (p.file !== last) { md.push('\n## ' + p.file); last = p.file; }
  md.push(`@${p.off} (len ${p.len})  EN ${p.en || '(leer)'}`);
  md.push(`                 FR ${p.fr}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'pairs_clean.md'), md.join('\n') + '\n');
console.log('Gefundene ASCII-Textpaare:', out.length);
