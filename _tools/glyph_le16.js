// glyph_le16.js - Korrekte LE16-Lesung der Glyph-ID-Tabelle in 0BOOT.BIN @64265
// EU: 0x92, 0x94, 0x96... (aufsteigend unicodet) | FR: 0x00,0x00,0x02,0x04...
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const START = 410213;      // file byte (decimal) aus boot_diff
const LEN = 5313;          // run length from boot_diff (adjusted)
const count = Math.floor(LEN / 2);

console.log(`Glyph L16 table @${START}..${START + LEN} (${count} Eintraege)`);
console.log('idx | EU(LE16) | FR(LE16) | diff');

const rows = [];
for (let i = 0; i < count; i++) {
  const off = START + i * 2;
  const euV = eu[off] | (eu[off + 1] << 8);
  const frV = fr[off] | (fr[off + 1] << 8);
  rows.push({ i, euV, frV, diff: frV - euV });
}
// Print first 64 rows (readable German mapped IDs include 3-byte values)
	for (const r of rows.slice(0, 64)) console.log(`  ${String(r.i).padStart(4)} | 0x${r.euV.toString(16).padStart(4, '0')} | 0x${r.frV.toString(16).padStart(4, '0')} | ${r.diff}`);
	// Distinct EU values
	const euSet = new Set(rows.map(r => r.euV));
	console.log('Distinct EU glyph-IDs:', euSet.size);
	console.log('Max EU glyph-ID:', Math.max(...euSet));
	console.log('Min EU glyph-ID:', Math.min(...euSet));
	// Distinct FR values
	const frSet = new Set(rows.map(r => r.frV));
	console.log('Distinct FR glyph-IDs:', frSet.size);
	console.log('Max FR glyph-ID:', Math.max(...frSet));
	console.log('Min FR glyph-ID:', Math.min(...frSet));
	// Speichere als CSV:
	const csv = ['idx,eu_le16,fr_le16'];
	for (const r of rows) csv.push(`${r.i},${r.euV},${r.frV}`);
	fs.writeFileSync(path.join(ROOT, '_work', 'glyph_table_le16.csv'), csv.join('\n') + '\n');
	console.log('Gespeichert: _work/glyph_table_le16.csv');
