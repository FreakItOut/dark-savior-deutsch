// sshtmlpatch2.js — Die FR-Patch-Records robust parsen
const fs = require('fs');
const html = fs.readFileSync('C:/Users/FreakItOut/Documents/Dark Savior Übersetzung/französische übersetzung/Appliquer_1.1.3_FRENCH.html', 'latin1');
const i = html.indexOf('const P=');
const j = html.indexOf('const CUE', i);
let s = html.slice(i + 8, j).trim();
// Das schliessende } finden (das JSON = ein Objekt)
let depth = 0, inStr = false, esc = false, end = -1;
for (let k = 0; k < s.length; k++) {
  const c = s[k];
  if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
  if (c === '"') { inStr = true; continue; }
  if (c === '{') depth++;
  else if (c === '}') { depth--; if (depth === 0) { end = k; break; } }
}
s = s.slice(0, end + 1);
console.log('Die JSON-Laenge (bereinigt): ' + s.length);
const P = JSON.parse(s);
console.log('Die Keys: ' + Object.keys(P).join(', '));
console.log('Die Records: ' + P.records.length);
const recs = P.records.map(r => ({ off: r.offset, len: Math.floor(r.data.length * 3 / 4) }));
let tot = 0; for (const r of recs) tot += r.len;
console.log('Die Bytes gesamt: ' + tot);
console.log('\nDie groessten 15:');
for (const r of [...recs].sort((a, b) => b.len - a.len).slice(0, 15)) console.log('  0x' + r.off.toString(16) + ' len ' + r.len);
console.log('\nDie ersten 30 (sortiert):');
for (const r of [...recs].sort((a, b) => a.off - b.off).slice(0, 30)) console.log('  0x' + r.off.toString(16) + ' len ' + r.len);
