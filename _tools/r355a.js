// r355a.js — Eintraege nach Zeilenlaengen-Signatur suchen (Du!/20/11)
const fs = require('fs');
const lines = fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/);
const cands = [];
for (const l of lines) {
  const m = l.match(/^([\d,\/]+)=(.*)$/);
  if (!m) continue;
  const segs = m[2].split(/\\n/);
  if (segs.length < 3) continue;
  const clean = (s) => s.replace(/\{[0-9a-f]{2}\}/gi, '').replace(/\{(seite|end)}/g, '');
  const a = clean(segs[0]), b = clean(segs[1]), c = clean(segs[2]);
  if (/Du/.test(a) && Math.abs(b.length - 20) <= 4 && Math.abs(c.length - 11) <= 4) {
    cands.push(m[1] + ' [' + a.length + '/' + b.length + '/' + c.length + '] ' + m[2].slice(0, 100));
  }
}
console.log('Kandidaten: ' + cands.length);
for (const c of cands.slice(0, 30)) console.log(c);
