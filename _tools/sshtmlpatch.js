// sshtmlpatch.js — Die FR-Patch-Records aus dem Applier-HTML (die Dialog-Block-Karte!)
const fs = require('fs');
const html = fs.readFileSync('C:/Users/FreakItOut/Documents/Dark Savior Übersetzung/französische übersetzung/Appliquer_1.1.3_FRENCH.html', 'latin1');
const i = html.indexOf('const P=');
console.log('P @' + i);
// Das JSON endet vor "\nconst CUE"
const j = html.indexOf('\nconst CUE', i);
const jsonStr = html.slice(i + 8, j).trim();
console.log('Die JSON-Laenge: ' + jsonStr.length);
let P;
try { P = JSON.parse(jsonStr); } catch (e) { console.log('Parse-Fehler: ' + e.message); process.exit(1); }
console.log('Die Keys: ' + Object.keys(P).join(', '));
console.log('Die Records: ' + P.records.length);
let tot = 0;
const recs = P.records.map(r => ({ off: r.offset, len: Math.floor(r.data.length * 3 / 4) }));
for (const r of recs) tot += r.len;
console.log('Die Bytes gesamt: ' + tot);
console.log('Die Top-20 nach Groesse:');
recs.sort((a, b) => b.len - a.len);
for (const r of recs.slice(0, 20)) console.log('  0x' + r.off.toString(16) + ' len ' + r.len);
console.log('\nDie Offsets sortiert (die ersten 40):');
recs.sort((a, b) => a.off - b.off);
for (const r of recs.slice(0, 40)) console.log('  0x' + r.off.toString(16) + '-' + (r.off + r.len).toString(16) + ' (' + r.len + ')');
