// r742a.js — FR-Patcher-HTML auswerten: Records dekodieren, Format bestimmen, FR-Disc bauen
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync('französische Übersetzung/Appliquer_1.1.3_FRENCH.html', 'latin1');
const i = html.indexOf('const P=');
let k = html.indexOf('{', i), depth = 0, inStr = false, esc = false, end = -1;
for (let p = k; p < html.length; p++) {
  const c = html[p];
  if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
  if (c === '"') { inStr = true; continue; }
  if (c === '{') depth++;
  else if (c === '}') { depth--; if (depth === 0) { end = p + 1; break; } }
}
console.log('P-Block:', k, end);
const src = html.slice(k, end);
const P = JSON.parse(src);
console.log('size', P.size, 'records', P.records.length, 'names', P.output_name);
let total = 0;
for (const r of P.records) total += Buffer.from(r.data, 'base64').length;
console.log('Summe Bytes:', total);
const orig = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
console.log('Track1:', orig.length, 'size match:', orig.length === P.size);
// erste Records zeigen (Offset, Laenge, Rohbytes Anfang)
for (const r of P.records.slice(0, 5)) {
  const d = Buffer.from(r.data, 'base64');
  console.log('off=' + r.offset + ' (0x' + r.offset.toString(16) + ') len=' + d.length + ' head=' + d.slice(0, 16).toString('hex'));
}
fs.writeFileSync('_work/fr_records.json', JSON.stringify({ size: P.size, source: P.source_sha256, target: P.target_sha256, records: P.records.map(r => ({ offset: r.offset, data: r.data })) }));
