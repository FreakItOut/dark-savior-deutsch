// glyph_mapper.js - VollstÃ¤ndige LE16-Glyph-Tabelle aus 0BOOT.BIN @410213..415526
// und "Story-Stream-Decoder" fÃ¼r PROGRAM.423 @27345.. (via JP-Stream identisch wie FR).
//
// Fund:
//  - Tabelle LE16 entry [i] -> glyph-ID; EU-Werte starten bei 0x92 und laufen asc.
//  - FR's Werte: 0,0,2,4,6,8,a,c,e,10,12,c,14,16,18,1a,1c,1e,...,30,32,00,3c,3e,0c,...
// CLI:  node _tools/glyph_mapper.js     -> volle Tabellenausgabe + story decode.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBoot = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const frBoot = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');

const TSTART = 410213, TCOUNT = 2656;
function le16(buf, off, n) {
  const r = [];
  for (let i = 0; i < n; i++) r.push(buf[off + i * 2] | (buf[off + i * 2 + 1] << 8));
  return r;
}
const euTab = le16(euBoot, TSTART, TCOUNT);
const frTab = le16(frBoot, TSTART, TCOUNT);

// Offsets der deutschen Glyph-ID Werte (abnehmende / abweichende der Reihe)
const euVals = new Map(); const frVals = new Map();
for (let i = 0; i < TCOUNT; i++) {
  euVals.set(euTab[i], i);
  frVals.set(frTab[i], i);
}
console.log('== EU glyph table (first 64 entries) ==');
for (let i = 0; i < 64; i++) console.log(`  [${i.toString().padStart(4)}] 0x${euTab[i].toString(16).padStart(4, '0')}   FR: 0x${frTab[i].toString(16).padStart(4, '0')}`);
console.log(`  ... (total ${TCOUNT} entries; EU max glyph 0x${Math.max(...euTab).toString(16)})`);

// Story file info
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const file = process.argv[2] || 'D_SAVIOR/PROGRAM.423';
const start = parseInt(process.argv[3] || '27345', 10);
const len = parseInt(process.argv[4] || '96', 10);
const eu = euFsm.readFile(file), jp = jpFsm.readFile(file);

console.log(`\n== Story stream decode \u2014 ${file} @${start} ===`);
console.log('byte | EU char | EU glyph | JP byte | JP glyph');
for (let i = 0; i < len && start + i < Math.min(eu.length, jp.length); i++) {
  const euB = eu[start + i], jpB = jp[start + i];
  const euG = euTab[euB] ?? null, jpG = euTab[jpB] ?? null;
  const ch = v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
  console.log(`${(start + i).toString(10).padStart(7)} | 0x${euB.toString(16).padStart(2, '0')} (${ch(euB)}) | 0x${(euG ?? 0xFFFF).toString(16).padStart(4, '0')} | 0x${jpB.toString(16).padStart(2, '0')} (${ch(jpB)}) | 0x${(jpG ?? 0xFFFF).toString(16).padStart(4, '0')}`);
}
console.log('\nFazit: Diese Ausgabe/decode IST die Grundlage fÃ¼r den deutschen Codec-Stream der Dialog-Layout-Ebene.');
