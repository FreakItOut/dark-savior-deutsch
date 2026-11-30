// extract_patch.js – Liest den französischen HTML-Patcher und extrahiert das P-Objekt als JSON.
// Es schreibt zusätzlich Metadaten über die Patch-Records nach _work/fr_patch_meta.json.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HTML = path.join(ROOT, 'französische Übersetzung', 'Appliquer_1.1.3_FRENCH.html');
const OUT_JSON = path.join(ROOT, '_work', 'fr_patch.json');
const OUT_META = path.join(ROOT, '_work', 'fr_patch_meta.json');

const html = fs.readFileSync(HTML, 'utf8');
const lines = html.split('\n');
const pLine = lines.find(l => l.includes('const P={'));
if (!pLine) throw new Error('P-Objekt nicht gefunden');

const start = pLine.indexOf('{');
const end = pLine.lastIndexOf('}');
if (start < 0 || end < 0) throw new Error('JSON-Grenzen nicht gefunden');
const jsonText = pLine.slice(start, end + 1);
const P = JSON.parse(jsonText);

fs.writeFileSync(OUT_JSON, JSON.stringify(P));

// Metadaten
const records = P.records.map((r, i) => {
  const raw = Buffer.from(r.data, 'base64');
  return {
    index: i,
    offset: r.offset,
    length: raw.length,
  };
});
records.sort((a, b) => a.offset - b.offset);

const meta = {
  size: P.size,
  source_sha256: P.source_sha256,
  target_sha256: P.target_sha256,
  output_name: P.output_name,
  cue_name: P.cue_name,
  track2: P.track2,
  recordCount: P.records.length,
  minOffset: records[0].offset,
  maxEnd: Math.max(...records.map(r => r.offset + r.length)),
  totalPatchedBytes: records.reduce((s, r) => s + r.length, 0),
  sortedOffsets: records,
};
fs.writeFileSync(OUT_META, JSON.stringify(meta, null, 2));

console.log('Größe Track 1:', P.size);
console.log('Source SHA256:', P.source_sha256);
console.log('Target SHA256:', P.target_sha256);
console.log('Records:', P.records.length, '| min Offset:', meta.minOffset, '| max Ende:', meta.maxEnd, '| gepatchte Bytes (brutto):', meta.totalPatchedBytes);
console.log('Erste 20 Records:');
records.slice(0, 20).forEach(r => console.log(`  #${String(r.index).padStart(3)} offset=${r.offset} len=${r.length}`));
